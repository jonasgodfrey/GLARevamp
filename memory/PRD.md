# Guiding Light Assembly Abuja - Website & CMS

## Original Problem Statement
Build a modern, responsive church website with a CMS back office for Guiding Light Assembly Abuja.

## Architecture
- **Frontend**: React with Tailwind CSS
- **Backend**: FastAPI (Python)
- **Database**: MongoDB
- **Authentication**: JWT-based admin authentication

## User Personas
1. **Website Visitors**: Church members, visitors seeking information about services, events, sermons
2. **Admin**: Single administrator managing all website content

## Core Requirements
- Public website with Home, About, Sermons, Events, Gallery, Blog, Contact pages
- Admin CMS for content management
- YouTube livestream integration
- Prayer request and contact forms
- Image gallery with categories
- Mobile-responsive design

## What's Been Implemented (March 2026)

### Public Website Pages
- ✅ Homepage with hero, service times, latest sermon, events preview, gallery preview, prayer request form
- ✅ About Page with church overview, vision, mission, leadership
- ✅ Sermons Page with search, filter by speaker/series, YouTube video embeds
- ✅ Events Page with upcoming/past events, countdown timers
- ✅ Gallery Page with category filters, lightbox view
- ✅ Blog/Posts Page
- ✅ Contact Page with Google Maps, contact form

### Admin CMS
- ✅ Admin login/registration with JWT authentication
- ✅ Dashboard with statistics
- ✅ Posts Manager (CRUD)
- ✅ Sermons Manager (CRUD with YouTube URL)
- ✅ Events Manager (CRUD)
- ✅ Gallery Manager (upload, delete, categorize)
- ✅ Livestream Manager (YouTube URL, enable/disable toggle)
- ✅ Prayer Requests viewer
- ✅ Contact Messages viewer
- ✅ Site Settings manager

### Branding
- Primary Color: #cdac69 (gold)
- Dark Background: #0a0a0a, #111111, #1c1c1c
- Typography: Playfair Display (headings), Manrope (body)
- Logo: GLA Abuja Worship Centre

## API Endpoints
- `/api/auth/*` - Authentication
- `/api/posts/*` - Blog posts CRUD
- `/api/sermons/*` - Sermons CRUD
- `/api/events/*` - Events CRUD
- `/api/gallery/*` - Gallery CRUD
- `/api/livestream` - Livestream settings
- `/api/prayer-requests/*` - Prayer requests
- `/api/contact/*` - Contact messages
- `/api/settings` - Site settings
- `/api/upload/{category}` - File uploads
- `/api/dashboard/stats` - Dashboard statistics

## Prioritized Backlog

### P0 (Critical) - DONE
- All core functionality implemented

### P1 (High Priority)
- Newsletter signup functionality
- Sermon search optimization
- Image compression on upload

### P2 (Medium Priority)
- Email notifications for prayer requests
- Social sharing for sermons/posts
- SEO sitemap generation

## Next Tasks
1. Add sample content (sermons, events, gallery images) via admin panel
2. Configure social media URLs in settings
3. Set up actual YouTube channel URL for livestream
4. Customize leadership team information
