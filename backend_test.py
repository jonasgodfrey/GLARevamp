import requests
import sys
import json
from datetime import datetime

class ChurchWebsiteAPITester:
    def __init__(self, base_url="https://church-builder-2.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_base = f"{base_url}/api"
        self.token = None
        self.admin_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.created_items = {
            'posts': [],
            'sermons': [],
            'events': [],
            'gallery': [],
            'prayer_requests': [],
            'contact_messages': []
        }

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.api_base}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        if self.token:
            headers['Authorization'] = f'Bearer {self.token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return True, response.json() if response.content else {}
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_detail = response.json()
                    print(f"   Error: {error_detail}")
                except:
                    print(f"   Response: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_admin_registration(self):
        """Test admin registration (first-time setup)"""
        test_email = f"admin@test{datetime.now().strftime('%H%M%S')}.com"
        test_password = "TestAdmin123!"
        
        success, response = self.run_test(
            "Admin Registration",
            "POST",
            "auth/register",
            200,
            data={"email": test_email, "password": test_password}
        )
        
        if success and 'access_token' in response:
            self.token = response['access_token']
            self.admin_id = response['admin']['id']
            print(f"   Admin created: {test_email}")
            return True, test_email, test_password
        return False, None, None

    def test_admin_login(self, email, password):
        """Test admin login"""
        success, response = self.run_test(
            "Admin Login",
            "POST",
            "auth/login",
            200,
            data={"email": email, "password": password}
        )
        
        if success and 'access_token' in response:
            self.token = response['access_token']
            return True
        return False

    def test_get_admin_info(self):
        """Test getting current admin info"""
        success, response = self.run_test(
            "Get Admin Info",
            "GET",
            "auth/me",
            200
        )
        return success

    def test_site_settings(self):
        """Test site settings endpoints"""
        # Get settings
        success, settings = self.run_test(
            "Get Site Settings",
            "GET",
            "settings",
            200
        )
        
        if not success:
            return False
            
        # Update settings
        updated_settings = {
            "church_name": "Test Church Updated",
            "tagline": "Testing Tagline",
            "address": "123 Test Street, Test City",
            "phone": "+1234567890",
            "email": "test@church.com",
            "service_day": "Sunday",
            "service_time": "10:00 AM",
            "about_short": "Test about section",
            "vision": "Test vision",
            "mission": "Test mission"
        }
        
        success, response = self.run_test(
            "Update Site Settings",
            "PUT",
            "settings",
            200,
            data=updated_settings
        )
        return success

    def test_posts_crud(self):
        """Test posts CRUD operations"""
        # Create post
        post_data = {
            "title": "Test Blog Post",
            "content": "This is a test blog post content.",
            "status": "published"
        }
        
        success, response = self.run_test(
            "Create Post",
            "POST",
            "posts",
            200,
            data=post_data
        )
        
        if not success:
            return False
            
        post_id = response.get('id')
        self.created_items['posts'].append(post_id)
        
        # Get all posts
        success, posts = self.run_test(
            "Get All Posts",
            "GET",
            "posts",
            200
        )
        
        if not success:
            return False
            
        # Get post by slug
        if posts and len(posts) > 0:
            slug = posts[0].get('slug')
            success, post = self.run_test(
                "Get Post by Slug",
                "GET",
                f"posts/{slug}",
                200
            )
            
            if not success:
                return False
        
        # Update post
        update_data = {
            "title": "Updated Test Post",
            "content": "Updated content"
        }
        
        success, response = self.run_test(
            "Update Post",
            "PUT",
            f"posts/{post_id}",
            200,
            data=update_data
        )
        
        return success

    def test_sermons_crud(self):
        """Test sermons CRUD operations"""
        # Create sermon
        sermon_data = {
            "title": "Test Sermon",
            "speaker": "Pastor Test",
            "series": "Test Series",
            "description": "This is a test sermon description.",
            "video_url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            "sermon_date": "2024-01-15"
        }
        
        success, response = self.run_test(
            "Create Sermon",
            "POST",
            "sermons",
            200,
            data=sermon_data
        )
        
        if not success:
            return False
            
        sermon_id = response.get('id')
        self.created_items['sermons'].append(sermon_id)
        
        # Get all sermons
        success, sermons = self.run_test(
            "Get All Sermons",
            "GET",
            "sermons",
            200
        )
        
        if not success:
            return False
            
        # Get latest sermon
        success, latest = self.run_test(
            "Get Latest Sermon",
            "GET",
            "sermons/latest",
            200
        )
        
        if not success:
            return False
            
        # Get speakers and series
        success, speakers = self.run_test(
            "Get Speakers",
            "GET",
            "sermons/meta/speakers",
            200
        )
        
        success2, series = self.run_test(
            "Get Series",
            "GET",
            "sermons/meta/series",
            200
        )
        
        return success and success2

    def test_events_crud(self):
        """Test events CRUD operations"""
        # Create event
        event_data = {
            "title": "Test Event",
            "description": "This is a test event description.",
            "event_date": "2024-12-25",
            "event_time": "18:00",
            "location": "Test Church Hall"
        }
        
        success, response = self.run_test(
            "Create Event",
            "POST",
            "events",
            200,
            data=event_data
        )
        
        if not success:
            return False
            
        event_id = response.get('id')
        self.created_items['events'].append(event_id)
        
        # Get all events
        success, events = self.run_test(
            "Get All Events",
            "GET",
            "events",
            200
        )
        
        if not success:
            return False
            
        # Get upcoming events
        success, upcoming = self.run_test(
            "Get Upcoming Events",
            "GET",
            "events",
            200,
            params={"upcoming": True}
        )
        
        return success

    def test_gallery_crud(self):
        """Test gallery CRUD operations"""
        # Create gallery item
        gallery_data = {
            "image_path": "/uploads/gallery/test-image.jpg",
            "caption": "Test Image Caption",
            "category": "worship"
        }
        
        success, response = self.run_test(
            "Create Gallery Item",
            "POST",
            "gallery",
            200,
            data=gallery_data
        )
        
        if not success:
            return False
            
        gallery_id = response.get('id')
        self.created_items['gallery'].append(gallery_id)
        
        # Get all gallery items
        success, gallery = self.run_test(
            "Get All Gallery Items",
            "GET",
            "gallery",
            200
        )
        
        return success

    def test_livestream(self):
        """Test livestream settings"""
        # Get livestream settings
        success, livestream = self.run_test(
            "Get Livestream Settings",
            "GET",
            "livestream",
            200
        )
        
        if not success:
            return False
            
        # Update livestream settings
        update_data = {
            "youtube_url": "https://www.youtube.com/watch?v=test123",
            "is_active": True
        }
        
        success, response = self.run_test(
            "Update Livestream Settings",
            "PUT",
            "livestream",
            200,
            data=update_data
        )
        
        return success

    def test_prayer_requests(self):
        """Test prayer requests"""
        # Create prayer request (public endpoint)
        prayer_data = {
            "name": "Test User",
            "email": "test@example.com",
            "request": "Please pray for my family."
        }
        
        success, response = self.run_test(
            "Create Prayer Request",
            "POST",
            "prayer-requests",
            200,
            data=prayer_data
        )
        
        if not success:
            return False
            
        request_id = response.get('id')
        self.created_items['prayer_requests'].append(request_id)
        
        # Get all prayer requests (admin only)
        success, requests = self.run_test(
            "Get All Prayer Requests",
            "GET",
            "prayer-requests",
            200
        )
        
        if not success:
            return False
            
        # Mark as read
        success, response = self.run_test(
            "Mark Prayer Request as Read",
            "PUT",
            f"prayer-requests/{request_id}/read",
            200
        )
        
        return success

    def test_contact_messages(self):
        """Test contact messages"""
        # Create contact message (public endpoint)
        contact_data = {
            "name": "Test Contact",
            "email": "contact@example.com",
            "phone": "+1234567890",
            "message": "This is a test contact message."
        }
        
        success, response = self.run_test(
            "Create Contact Message",
            "POST",
            "contact",
            200,
            data=contact_data
        )
        
        if not success:
            return False
            
        message_id = response.get('id')
        self.created_items['contact_messages'].append(message_id)
        
        # Get all contact messages (admin only)
        success, messages = self.run_test(
            "Get All Contact Messages",
            "GET",
            "contact",
            200
        )
        
        return success

    def test_dashboard_stats(self):
        """Test dashboard statistics"""
        success, stats = self.run_test(
            "Get Dashboard Stats",
            "GET",
            "dashboard/stats",
            200
        )
        
        if success:
            print(f"   Dashboard stats: {stats}")
        
        return success

    def cleanup_created_items(self):
        """Clean up created test items"""
        print("\n🧹 Cleaning up test data...")
        
        # Delete posts
        for post_id in self.created_items['posts']:
            self.run_test(f"Delete Post {post_id}", "DELETE", f"posts/{post_id}", 200)
            
        # Delete sermons
        for sermon_id in self.created_items['sermons']:
            self.run_test(f"Delete Sermon {sermon_id}", "DELETE", f"sermons/{sermon_id}", 200)
            
        # Delete events
        for event_id in self.created_items['events']:
            self.run_test(f"Delete Event {event_id}", "DELETE", f"events/{event_id}", 200)
            
        # Delete gallery items
        for gallery_id in self.created_items['gallery']:
            self.run_test(f"Delete Gallery Item {gallery_id}", "DELETE", f"gallery/{gallery_id}", 200)
            
        # Delete prayer requests
        for request_id in self.created_items['prayer_requests']:
            self.run_test(f"Delete Prayer Request {request_id}", "DELETE", f"prayer-requests/{request_id}", 200)
            
        # Delete contact messages
        for message_id in self.created_items['contact_messages']:
            self.run_test(f"Delete Contact Message {message_id}", "DELETE", f"contact/{message_id}", 200)

def main():
    print("🚀 Starting Church Website API Tests...")
    tester = ChurchWebsiteAPITester()
    
    # Test admin registration/login
    success, email, password = tester.test_admin_registration()
    if not success:
        # Try to login with existing admin (if registration failed because admin exists)
        print("Registration failed, trying default login...")
        success = tester.test_admin_login("admin@test.com", "password123")
        if not success:
            print("❌ Could not authenticate admin. Stopping tests.")
            return 1
    
    # Test admin info
    if not tester.test_get_admin_info():
        print("❌ Admin info test failed")
    
    # Test all endpoints
    test_results = []
    test_results.append(("Site Settings", tester.test_site_settings()))
    test_results.append(("Posts CRUD", tester.test_posts_crud()))
    test_results.append(("Sermons CRUD", tester.test_sermons_crud()))
    test_results.append(("Events CRUD", tester.test_events_crud()))
    test_results.append(("Gallery CRUD", tester.test_gallery_crud()))
    test_results.append(("Livestream", tester.test_livestream()))
    test_results.append(("Prayer Requests", tester.test_prayer_requests()))
    test_results.append(("Contact Messages", tester.test_contact_messages()))
    test_results.append(("Dashboard Stats", tester.test_dashboard_stats()))
    
    # Clean up test data
    tester.cleanup_created_items()
    
    # Print results
    print(f"\n📊 Test Results:")
    print(f"Tests passed: {tester.tests_passed}/{tester.tests_run}")
    
    print(f"\n📋 Feature Test Results:")
    for test_name, result in test_results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"  {status} {test_name}")
    
    # Return success if all major features work
    failed_tests = [name for name, result in test_results if not result]
    if failed_tests:
        print(f"\n❌ Failed features: {', '.join(failed_tests)}")
        return 1
    else:
        print(f"\n✅ All major features working!")
        return 0

if __name__ == "__main__":
    sys.exit(main())