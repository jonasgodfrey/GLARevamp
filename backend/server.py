from fastapi import FastAPI, APIRouter, HTTPException, Depends, UploadFile, File, Form, status, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import bcrypt
import shutil
import httpx
import hmac
import hashlib

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
SECRET_KEY = os.environ.get('JWT_SECRET', 'guiding-light-assembly-secret-key-2024')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_HOURS = 24

# Paystack Configuration
PAYSTACK_SECRET_KEY = os.environ.get('PAYSTACK_SECRET_KEY', '')
PAYSTACK_PUBLIC_KEY = os.environ.get('PAYSTACK_PUBLIC_KEY', '')

# Create the main app
app = FastAPI(title="Guiding Light Assembly API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Security
security = HTTPBearer()

# Upload directories
UPLOAD_DIR = ROOT_DIR / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)
(UPLOAD_DIR / "gallery").mkdir(exist_ok=True)
(UPLOAD_DIR / "sermons").mkdir(exist_ok=True)
(UPLOAD_DIR / "events").mkdir(exist_ok=True)
(UPLOAD_DIR / "posts").mkdir(exist_ok=True)

# Mount static files for uploads
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")

# ==================== MODELS ====================

class AdminCreate(BaseModel):
    email: EmailStr
    password: str

class AdminLogin(BaseModel):
    email: EmailStr
    password: str

class AdminResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    email: str
    created_at: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    admin: AdminResponse

class PostBase(BaseModel):
    title: str
    content: str
    featured_image: Optional[str] = None
    status: str = "draft"  # draft, published

class PostCreate(PostBase):
    pass

class PostUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    featured_image: Optional[str] = None
    status: Optional[str] = None

class PostResponse(PostBase):
    model_config = ConfigDict(extra="ignore")
    id: str
    slug: str
    created_at: str
    updated_at: str

class SermonBase(BaseModel):
    title: str
    speaker: str
    series: Optional[str] = None
    description: Optional[str] = None
    video_url: str
    thumbnail: Optional[str] = None
    sermon_date: str

class SermonCreate(SermonBase):
    pass

class SermonUpdate(BaseModel):
    title: Optional[str] = None
    speaker: Optional[str] = None
    series: Optional[str] = None
    description: Optional[str] = None
    video_url: Optional[str] = None
    thumbnail: Optional[str] = None
    sermon_date: Optional[str] = None

class SermonResponse(SermonBase):
    model_config = ConfigDict(extra="ignore")
    id: str
    slug: str
    created_at: str

class EventBase(BaseModel):
    title: str
    description: str
    event_date: str
    event_time: str
    location: str
    banner: Optional[str] = None

class EventCreate(EventBase):
    pass

class EventUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    event_date: Optional[str] = None
    event_time: Optional[str] = None
    location: Optional[str] = None
    banner: Optional[str] = None

class EventResponse(EventBase):
    model_config = ConfigDict(extra="ignore")
    id: str
    slug: str
    created_at: str

class GalleryBase(BaseModel):
    image_path: str
    caption: Optional[str] = None
    category: str = "general"  # worship, conferences, community, general

class GalleryCreate(GalleryBase):
    pass

class GalleryResponse(GalleryBase):
    model_config = ConfigDict(extra="ignore")
    id: str
    created_at: str

class LivestreamBase(BaseModel):
    youtube_url: str
    is_active: bool = False

class LivestreamUpdate(BaseModel):
    youtube_url: Optional[str] = None
    is_active: Optional[bool] = None

class LivestreamResponse(LivestreamBase):
    model_config = ConfigDict(extra="ignore")
    id: str
    updated_at: str

class PrayerRequestCreate(BaseModel):
    name: str
    email: EmailStr
    request: str

class PrayerRequestResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    email: str
    request: str
    created_at: str
    is_read: bool = False

class ContactMessage(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None
    message: str

class ContactMessageResponse(ContactMessage):
    model_config = ConfigDict(extra="ignore")
    id: str
    created_at: str

class SiteSettings(BaseModel):
    church_name: str = "Guiding Light Assembly Abuja"
    tagline: str = "Building Leaders. Changing the World"
    address: str = "123 Faith Avenue, Wuse 2, Abuja, Nigeria"
    phone: str = "+234 800 123 4567"
    email: str = "info@guidinglightassembly.org"
    service_day: str = "Sunday"
    service_time: str = "9:00 AM"
    about_short: str = "Welcome to Guiding Light Assembly - a place where faith meets purpose."
    vision: str = "To raise a generation of leaders who will transform their world through the power of God's Word."
    mission: str = "To build leaders through the teaching of God's Word, fellowship, and community service."
    facebook_url: Optional[str] = None
    instagram_url: Optional[str] = None
    twitter_url: Optional[str] = None
    youtube_url: Optional[str] = None

class SiteSettingsResponse(SiteSettings):
    model_config = ConfigDict(extra="ignore")
    id: str
    updated_at: str

# ==================== HELPER FUNCTIONS ====================

def create_slug(title: str) -> str:
    """Create URL-friendly slug from title"""
    import re
    slug = title.lower().strip()
    slug = re.sub(r'[^\w\s-]', '', slug)
    slug = re.sub(r'[-\s]+', '-', slug)
    return slug + "-" + str(uuid.uuid4())[:8]

def hash_password(password: str) -> str:
    """Hash password using bcrypt"""
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    """Verify password against hash"""
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_access_token(data: dict) -> str:
    """Create JWT access token"""
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(hours=ACCESS_TOKEN_EXPIRE_HOURS)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

async def get_current_admin(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Verify JWT token and return admin"""
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        admin_id = payload.get("sub")
        if admin_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        admin = await db.admins.find_one({"id": admin_id}, {"_id": 0})
        if admin is None:
            raise HTTPException(status_code=401, detail="Admin not found")
        return admin
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# ==================== AUTH ROUTES ====================

@api_router.post("/auth/register", response_model=TokenResponse)
async def register_admin(admin_data: AdminCreate):
    """Register new admin (only works if no admin exists)"""
    existing = await db.admins.find_one({})
    if existing:
        raise HTTPException(status_code=400, detail="Admin already exists. Only one admin allowed.")
    
    admin_id = str(uuid.uuid4())
    admin = {
        "id": admin_id,
        "email": admin_data.email,
        "password": hash_password(admin_data.password),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.admins.insert_one(admin)
    
    access_token = create_access_token({"sub": admin_id})
    return TokenResponse(
        access_token=access_token,
        admin=AdminResponse(id=admin_id, email=admin_data.email, created_at=admin["created_at"])
    )

@api_router.post("/auth/login", response_model=TokenResponse)
async def login_admin(login_data: AdminLogin):
    """Login admin"""
    admin = await db.admins.find_one({"email": login_data.email}, {"_id": 0})
    if not admin or not verify_password(login_data.password, admin["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    access_token = create_access_token({"sub": admin["id"]})
    return TokenResponse(
        access_token=access_token,
        admin=AdminResponse(id=admin["id"], email=admin["email"], created_at=admin["created_at"])
    )

@api_router.get("/auth/me", response_model=AdminResponse)
async def get_current_admin_info(admin: dict = Depends(get_current_admin)):
    """Get current admin info"""
    return AdminResponse(id=admin["id"], email=admin["email"], created_at=admin["created_at"])

# ==================== POSTS ROUTES ====================

@api_router.get("/posts", response_model=List[PostResponse])
async def get_posts(status: Optional[str] = None, limit: int = 100, skip: int = 0):
    """Get all posts (public can only see published)"""
    query = {}
    if status:
        query["status"] = status
    posts = await db.posts.find(query, {"_id": 0}).sort("created_at", -1).skip(skip).limit(limit).to_list(limit)
    return posts

@api_router.get("/posts/{slug}", response_model=PostResponse)
async def get_post(slug: str):
    """Get single post by slug"""
    post = await db.posts.find_one({"slug": slug}, {"_id": 0})
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    return post

@api_router.post("/posts", response_model=PostResponse)
async def create_post(post_data: PostCreate, admin: dict = Depends(get_current_admin)):
    """Create new post (admin only)"""
    post_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    post = {
        "id": post_id,
        "slug": create_slug(post_data.title),
        **post_data.model_dump(),
        "created_at": now,
        "updated_at": now
    }
    await db.posts.insert_one(post)
    return PostResponse(**{k: v for k, v in post.items() if k != "_id"})

@api_router.put("/posts/{post_id}", response_model=PostResponse)
async def update_post(post_id: str, post_data: PostUpdate, admin: dict = Depends(get_current_admin)):
    """Update post (admin only)"""
    update_data = {k: v for k, v in post_data.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No data to update")
    
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    if "title" in update_data:
        update_data["slug"] = create_slug(update_data["title"])
    
    result = await db.posts.update_one({"id": post_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Post not found")
    
    post = await db.posts.find_one({"id": post_id}, {"_id": 0})
    return PostResponse(**post)

@api_router.delete("/posts/{post_id}")
async def delete_post(post_id: str, admin: dict = Depends(get_current_admin)):
    """Delete post (admin only)"""
    result = await db.posts.delete_one({"id": post_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Post not found")
    return {"message": "Post deleted"}

# ==================== SERMONS ROUTES ====================

@api_router.get("/sermons", response_model=List[SermonResponse])
async def get_sermons(series: Optional[str] = None, speaker: Optional[str] = None, search: Optional[str] = None, limit: int = 100, skip: int = 0):
    """Get all sermons"""
    query = {}
    if series:
        query["series"] = series
    if speaker:
        query["speaker"] = speaker
    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}}
        ]
    sermons = await db.sermons.find(query, {"_id": 0}).sort("sermon_date", -1).skip(skip).limit(limit).to_list(limit)
    return sermons

@api_router.get("/sermons/latest", response_model=SermonResponse)
async def get_latest_sermon():
    """Get latest sermon"""
    sermon = await db.sermons.find_one({}, {"_id": 0}, sort=[("sermon_date", -1)])
    if not sermon:
        raise HTTPException(status_code=404, detail="No sermons found")
    return sermon

@api_router.get("/sermons/{slug}", response_model=SermonResponse)
async def get_sermon(slug: str):
    """Get single sermon by slug"""
    sermon = await db.sermons.find_one({"slug": slug}, {"_id": 0})
    if not sermon:
        raise HTTPException(status_code=404, detail="Sermon not found")
    return sermon

@api_router.post("/sermons", response_model=SermonResponse)
async def create_sermon(sermon_data: SermonCreate, admin: dict = Depends(get_current_admin)):
    """Create new sermon (admin only)"""
    sermon_id = str(uuid.uuid4())
    sermon = {
        "id": sermon_id,
        "slug": create_slug(sermon_data.title),
        **sermon_data.model_dump(),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.sermons.insert_one(sermon)
    return SermonResponse(**{k: v for k, v in sermon.items() if k != "_id"})

@api_router.put("/sermons/{sermon_id}", response_model=SermonResponse)
async def update_sermon(sermon_id: str, sermon_data: SermonUpdate, admin: dict = Depends(get_current_admin)):
    """Update sermon (admin only)"""
    update_data = {k: v for k, v in sermon_data.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No data to update")
    
    if "title" in update_data:
        update_data["slug"] = create_slug(update_data["title"])
    
    result = await db.sermons.update_one({"id": sermon_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Sermon not found")
    
    sermon = await db.sermons.find_one({"id": sermon_id}, {"_id": 0})
    return SermonResponse(**sermon)

@api_router.delete("/sermons/{sermon_id}")
async def delete_sermon(sermon_id: str, admin: dict = Depends(get_current_admin)):
    """Delete sermon (admin only)"""
    result = await db.sermons.delete_one({"id": sermon_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Sermon not found")
    return {"message": "Sermon deleted"}

# ==================== EVENTS ROUTES ====================

@api_router.get("/events", response_model=List[EventResponse])
async def get_events(upcoming: Optional[bool] = None, limit: int = 100, skip: int = 0):
    """Get all events"""
    query = {}
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    if upcoming is True:
        query["event_date"] = {"$gte": today}
    elif upcoming is False:
        query["event_date"] = {"$lt": today}
    
    sort_order = -1 if upcoming is False else 1
    events = await db.events.find(query, {"_id": 0}).sort("event_date", sort_order).skip(skip).limit(limit).to_list(limit)
    return events

@api_router.get("/events/{slug}", response_model=EventResponse)
async def get_event(slug: str):
    """Get single event by slug"""
    event = await db.events.find_one({"slug": slug}, {"_id": 0})
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    return event

@api_router.post("/events", response_model=EventResponse)
async def create_event(event_data: EventCreate, admin: dict = Depends(get_current_admin)):
    """Create new event (admin only)"""
    event_id = str(uuid.uuid4())
    event = {
        "id": event_id,
        "slug": create_slug(event_data.title),
        **event_data.model_dump(),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.events.insert_one(event)
    return EventResponse(**{k: v for k, v in event.items() if k != "_id"})

@api_router.put("/events/{event_id}", response_model=EventResponse)
async def update_event(event_id: str, event_data: EventUpdate, admin: dict = Depends(get_current_admin)):
    """Update event (admin only)"""
    update_data = {k: v for k, v in event_data.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No data to update")
    
    if "title" in update_data:
        update_data["slug"] = create_slug(update_data["title"])
    
    result = await db.events.update_one({"id": event_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Event not found")
    
    event = await db.events.find_one({"id": event_id}, {"_id": 0})
    return EventResponse(**event)

@api_router.delete("/events/{event_id}")
async def delete_event(event_id: str, admin: dict = Depends(get_current_admin)):
    """Delete event (admin only)"""
    result = await db.events.delete_one({"id": event_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Event not found")
    return {"message": "Event deleted"}

# ==================== GALLERY ROUTES ====================

@api_router.get("/gallery", response_model=List[GalleryResponse])
async def get_gallery(category: Optional[str] = None, limit: int = 100, skip: int = 0):
    """Get all gallery images"""
    query = {}
    if category:
        query["category"] = category
    images = await db.gallery.find(query, {"_id": 0}).sort("created_at", -1).skip(skip).limit(limit).to_list(limit)
    return images

@api_router.post("/gallery", response_model=GalleryResponse)
async def create_gallery_item(gallery_data: GalleryCreate, admin: dict = Depends(get_current_admin)):
    """Add image to gallery (admin only)"""
    gallery_id = str(uuid.uuid4())
    item = {
        "id": gallery_id,
        **gallery_data.model_dump(),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.gallery.insert_one(item)
    return GalleryResponse(**{k: v for k, v in item.items() if k != "_id"})

@api_router.delete("/gallery/{gallery_id}")
async def delete_gallery_item(gallery_id: str, admin: dict = Depends(get_current_admin)):
    """Delete gallery image (admin only)"""
    item = await db.gallery.find_one({"id": gallery_id})
    if not item:
        raise HTTPException(status_code=404, detail="Gallery item not found")
    
    # Delete file if exists
    if item.get("image_path"):
        file_path = UPLOAD_DIR / "gallery" / Path(item["image_path"]).name
        if file_path.exists():
            file_path.unlink()
    
    await db.gallery.delete_one({"id": gallery_id})
    return {"message": "Gallery item deleted"}

# ==================== LIVESTREAM ROUTES ====================

@api_router.get("/livestream", response_model=LivestreamResponse)
async def get_livestream():
    """Get livestream settings"""
    livestream = await db.livestream.find_one({}, {"_id": 0})
    if not livestream:
        # Create default livestream settings
        livestream = {
            "id": str(uuid.uuid4()),
            "youtube_url": "",
            "is_active": False,
            "updated_at": datetime.now(timezone.utc).isoformat()
        }
        await db.livestream.insert_one(livestream)
    return LivestreamResponse(**{k: v for k, v in livestream.items() if k != "_id"})

@api_router.put("/livestream", response_model=LivestreamResponse)
async def update_livestream(data: LivestreamUpdate, admin: dict = Depends(get_current_admin)):
    """Update livestream settings (admin only)"""
    update_data = {k: v for k, v in data.model_dump().items() if v is not None}
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    livestream = await db.livestream.find_one({})
    if livestream:
        await db.livestream.update_one({"id": livestream["id"]}, {"$set": update_data})
    else:
        update_data["id"] = str(uuid.uuid4())
        if "youtube_url" not in update_data:
            update_data["youtube_url"] = ""
        if "is_active" not in update_data:
            update_data["is_active"] = False
        await db.livestream.insert_one(update_data)
    
    livestream = await db.livestream.find_one({}, {"_id": 0})
    return LivestreamResponse(**livestream)

# ==================== PRAYER REQUESTS ROUTES ====================

@api_router.post("/prayer-requests", response_model=PrayerRequestResponse)
async def create_prayer_request(request_data: PrayerRequestCreate):
    """Submit prayer request (public)"""
    request_id = str(uuid.uuid4())
    prayer_request = {
        "id": request_id,
        **request_data.model_dump(),
        "is_read": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.prayer_requests.insert_one(prayer_request)
    return PrayerRequestResponse(**{k: v for k, v in prayer_request.items() if k != "_id"})

@api_router.get("/prayer-requests", response_model=List[PrayerRequestResponse])
async def get_prayer_requests(is_read: Optional[bool] = None, admin: dict = Depends(get_current_admin)):
    """Get all prayer requests (admin only)"""
    query = {}
    if is_read is not None:
        query["is_read"] = is_read
    requests = await db.prayer_requests.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return requests

@api_router.put("/prayer-requests/{request_id}/read")
async def mark_prayer_request_read(request_id: str, admin: dict = Depends(get_current_admin)):
    """Mark prayer request as read (admin only)"""
    result = await db.prayer_requests.update_one({"id": request_id}, {"$set": {"is_read": True}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Prayer request not found")
    return {"message": "Marked as read"}

@api_router.delete("/prayer-requests/{request_id}")
async def delete_prayer_request(request_id: str, admin: dict = Depends(get_current_admin)):
    """Delete prayer request (admin only)"""
    result = await db.prayer_requests.delete_one({"id": request_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Prayer request not found")
    return {"message": "Prayer request deleted"}

# ==================== CONTACT ROUTES ====================

@api_router.post("/contact", response_model=ContactMessageResponse)
async def submit_contact(contact_data: ContactMessage):
    """Submit contact message (public)"""
    contact_id = str(uuid.uuid4())
    message = {
        "id": contact_id,
        **contact_data.model_dump(),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.contact_messages.insert_one(message)
    return ContactMessageResponse(**{k: v for k, v in message.items() if k != "_id"})

@api_router.get("/contact", response_model=List[ContactMessageResponse])
async def get_contact_messages(admin: dict = Depends(get_current_admin)):
    """Get all contact messages (admin only)"""
    messages = await db.contact_messages.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return messages

@api_router.delete("/contact/{message_id}")
async def delete_contact_message(message_id: str, admin: dict = Depends(get_current_admin)):
    """Delete contact message (admin only)"""
    result = await db.contact_messages.delete_one({"id": message_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Message not found")
    return {"message": "Message deleted"}

# ==================== SITE SETTINGS ROUTES ====================

@api_router.get("/settings", response_model=SiteSettingsResponse)
async def get_site_settings():
    """Get site settings (public)"""
    settings = await db.site_settings.find_one({}, {"_id": 0})
    if not settings:
        # Create default settings
        settings = {
            "id": str(uuid.uuid4()),
            **SiteSettings().model_dump(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        }
        await db.site_settings.insert_one(settings)
    return SiteSettingsResponse(**settings)

@api_router.put("/settings", response_model=SiteSettingsResponse)
async def update_site_settings(data: SiteSettings, admin: dict = Depends(get_current_admin)):
    """Update site settings (admin only)"""
    settings = await db.site_settings.find_one({})
    update_data = data.model_dump()
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    if settings:
        await db.site_settings.update_one({"id": settings["id"]}, {"$set": update_data})
        update_data["id"] = settings["id"]
    else:
        update_data["id"] = str(uuid.uuid4())
        await db.site_settings.insert_one(update_data)
    
    return SiteSettingsResponse(**update_data)

# ==================== FILE UPLOAD ROUTES ====================

@api_router.post("/upload/{category}")
async def upload_file(category: str, file: UploadFile = File(...), admin: dict = Depends(get_current_admin)):
    """Upload file (admin only)"""
    if category not in ["gallery", "sermons", "events", "posts"]:
        raise HTTPException(status_code=400, detail="Invalid category")
    
    # Validate file type
    allowed_types = ["image/jpeg", "image/png", "image/gif", "image/webp"]
    if file.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail="Invalid file type. Only images allowed.")
    
    # Generate unique filename
    ext = Path(file.filename).suffix
    filename = f"{uuid.uuid4()}{ext}"
    file_path = UPLOAD_DIR / category / filename
    
    # Save file
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    return {"filename": filename, "path": f"/uploads/{category}/{filename}"}

# ==================== DASHBOARD STATS ROUTES ====================

@api_router.get("/dashboard/stats")
async def get_dashboard_stats(admin: dict = Depends(get_current_admin)):
    """Get dashboard statistics (admin only)"""
    sermons_count = await db.sermons.count_documents({})
    events_count = await db.events.count_documents({})
    posts_count = await db.posts.count_documents({})
    gallery_count = await db.gallery.count_documents({})
    prayer_requests_count = await db.prayer_requests.count_documents({})
    unread_prayers = await db.prayer_requests.count_documents({"is_read": False})
    contact_messages_count = await db.contact_messages.count_documents({})
    
    return {
        "sermons": sermons_count,
        "events": events_count,
        "posts": posts_count,
        "gallery": gallery_count,
        "prayer_requests": prayer_requests_count,
        "unread_prayers": unread_prayers,
        "contact_messages": contact_messages_count
    }

# ==================== SPEAKERS AND SERIES ====================

@api_router.get("/sermons/meta/speakers")
async def get_speakers():
    """Get unique speakers"""
    speakers = await db.sermons.distinct("speaker")
    return speakers

@api_router.get("/sermons/meta/series")
async def get_series():
    """Get unique series"""
    series = await db.sermons.distinct("series")
    return [s for s in series if s]

# ==================== PAYSTACK GIVING/DONATION ROUTES ====================

class GivingInitialize(BaseModel):
    email: EmailStr
    amount: float  # Amount in Naira
    giving_type: str  # tithe, offering, benevolent
    name: Optional[str] = None
    phone: Optional[str] = None
    callback_url: str

class GivingResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    reference: str
    email: str
    amount: float
    giving_type: str
    name: Optional[str] = None
    phone: Optional[str] = None
    status: str  # pending, success, failed
    created_at: str
    paid_at: Optional[str] = None

@api_router.post("/giving/initialize")
async def initialize_giving(data: GivingInitialize):
    """Initialize a giving/donation payment with Paystack"""
    if not PAYSTACK_SECRET_KEY:
        raise HTTPException(status_code=500, detail="Payment gateway not configured")
    
    # Convert Naira to Kobo (smallest unit)
    amount_kobo = int(data.amount * 100)
    reference = f"gla_{data.giving_type}_{uuid.uuid4().hex[:12]}"
    
    # Store giving record in database
    giving_record = {
        "id": str(uuid.uuid4()),
        "reference": reference,
        "email": data.email,
        "amount": data.amount,
        "giving_type": data.giving_type,
        "name": data.name,
        "phone": data.phone,
        "status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "paid_at": None
    }
    await db.givings.insert_one(giving_record)
    
    # Initialize transaction with Paystack
    async with httpx.AsyncClient() as client:
        response = await client.post(
            "https://api.paystack.co/transaction/initialize",
            headers={
                "Authorization": f"Bearer {PAYSTACK_SECRET_KEY}",
                "Content-Type": "application/json"
            },
            json={
                "email": data.email,
                "amount": amount_kobo,
                "reference": reference,
                "callback_url": data.callback_url,
                "metadata": {
                    "giving_type": data.giving_type,
                    "name": data.name,
                    "phone": data.phone,
                    "custom_fields": [
                        {"display_name": "Giving Type", "variable_name": "giving_type", "value": data.giving_type.title()},
                        {"display_name": "Donor Name", "variable_name": "donor_name", "value": data.name or "Anonymous"}
                    ]
                }
            }
        )
        result = response.json()
    
    if result.get("status"):
        return {
            "authorization_url": result["data"]["authorization_url"],
            "reference": result["data"]["reference"],
            "access_code": result["data"]["access_code"]
        }
    
    # Update record as failed
    await db.givings.update_one({"reference": reference}, {"$set": {"status": "failed"}})
    raise HTTPException(status_code=400, detail=result.get("message", "Payment initialization failed"))

@api_router.get("/giving/verify/{reference}")
async def verify_giving(reference: str):
    """Verify a giving payment with Paystack"""
    if not PAYSTACK_SECRET_KEY:
        raise HTTPException(status_code=500, detail="Payment gateway not configured")
    
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"https://api.paystack.co/transaction/verify/{reference}",
            headers={"Authorization": f"Bearer {PAYSTACK_SECRET_KEY}"}
        )
        result = response.json()
    
    if result.get("status") and result["data"]["status"] == "success":
        # Update giving record
        await db.givings.update_one(
            {"reference": reference},
            {"$set": {
                "status": "success",
                "paid_at": datetime.now(timezone.utc).isoformat()
            }}
        )
        return {
            "status": "success",
            "reference": reference,
            "amount": result["data"]["amount"] / 100,  # Convert kobo to naira
            "message": "Thank you for your generous giving!"
        }
    
    return {"status": "failed", "reference": reference, "message": "Payment verification failed"}

@api_router.post("/giving/webhook")
async def paystack_webhook(request: Request):
    """Handle Paystack webhook events"""
    from starlette.requests import Request
    
    signature = request.headers.get("x-paystack-signature", "")
    body = await request.body()
    
    # Verify signature
    if PAYSTACK_SECRET_KEY:
        computed_signature = hmac.new(
            PAYSTACK_SECRET_KEY.encode('utf-8'),
            body,
            hashlib.sha512
        ).hexdigest()
        
        if not hmac.compare_digest(computed_signature, signature):
            raise HTTPException(status_code=401, detail="Invalid signature")
    
    event = await request.json()
    
    if event.get("event") == "charge.success":
        reference = event["data"]["reference"]
        await db.givings.update_one(
            {"reference": reference},
            {"$set": {
                "status": "success",
                "paid_at": datetime.now(timezone.utc).isoformat()
            }}
        )
    
    return {"status": "ok"}

@api_router.get("/giving/history", response_model=List[GivingResponse])
async def get_giving_history(admin: dict = Depends(get_current_admin)):
    """Get all giving records (admin only)"""
    givings = await db.givings.find({"status": "success"}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return givings

@api_router.get("/giving/stats")
async def get_giving_stats(admin: dict = Depends(get_current_admin)):
    """Get giving statistics (admin only)"""
    # Get totals by giving type
    pipeline = [
        {"$match": {"status": "success"}},
        {"$group": {
            "_id": "$giving_type",
            "total": {"$sum": "$amount"},
            "count": {"$sum": 1}
        }}
    ]
    results = await db.givings.aggregate(pipeline).to_list(100)
    
    stats = {"tithe": 0, "offering": 0, "benevolent": 0, "total": 0}
    for r in results:
        if r["_id"] in stats:
            stats[r["_id"]] = r["total"]
        stats["total"] += r["total"]
    
    # Get recent givings count
    stats["total_transactions"] = await db.givings.count_documents({"status": "success"})
    
    return stats

@api_router.get("/giving/public-key")
async def get_paystack_public_key():
    """Get Paystack public key for frontend"""
    return {"public_key": PAYSTACK_PUBLIC_KEY}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
