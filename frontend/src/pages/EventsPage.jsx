import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Clock, MapPin, ArrowRight } from 'lucide-react';
import { eventsAPI } from '../lib/api';
import { formatDate, formatTime, truncateText, isUpcomingEvent, getCountdown } from '../lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

export default function EventsPage() {
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [pastEvents, setPastEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const [upcomingRes, pastRes] = await Promise.all([
        eventsAPI.getAll({ upcoming: true }),
        eventsAPI.getAll({ upcoming: false, limit: 12 }),
      ]);
      setUpcomingEvents(upcomingRes.data || []);
      setPastEvents(pastRes.data || []);
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div data-testid="events-page" className="pt-20">
      {/* Hero Section */}
      <section className="py-16 md:py-24 bg-[#111111]" data-testid="events-hero">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <span className="text-[#cdac69] text-sm uppercase tracking-widest mb-4 block">What's Happening</span>
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">Events</h1>
            <p className="text-xl text-white/70 max-w-2xl mx-auto">
              Join us for worship, fellowship, and community events.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Events List */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="spinner" />
            </div>
          ) : (
            <Tabs defaultValue="upcoming" className="w-full">
              <TabsList className="mb-8 bg-[#1c1c1c] border border-white/10">
                <TabsTrigger value="upcoming" data-testid="upcoming-tab">
                  Upcoming Events ({upcomingEvents.length})
                </TabsTrigger>
                <TabsTrigger value="past" data-testid="past-tab">
                  Past Events ({pastEvents.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="upcoming">
                {upcomingEvents.length === 0 ? (
                  <div className="text-center py-20">
                    <p className="text-white/60 text-lg">No upcoming events at the moment.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {upcomingEvents.map((event, index) => (
                      <EventCard key={event.id} event={event} index={index} showCountdown />
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="past">
                {pastEvents.length === 0 ? (
                  <div className="text-center py-20">
                    <p className="text-white/60 text-lg">No past events.</p>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {pastEvents.map((event, index) => (
                      <motion.div
                        key={event.id}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.05 }}
                        className="card-base"
                        data-testid={`past-event-${index}`}
                      >
                        {event.banner && (
                          <div className="aspect-video overflow-hidden opacity-70">
                            <img
                              src={event.banner}
                              alt={event.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <div className="p-6">
                          <span className="text-white/40 text-sm">
                            {formatDate(event.event_date)}
                          </span>
                          <h3 className="text-lg font-semibold text-white/80 mt-2">{event.title}</h3>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          )}
        </div>
      </section>
    </div>
  );
}

// Event Card Component
function EventCard({ event, index, showCountdown }) {
  const [countdown, setCountdown] = useState(getCountdown(event.event_date));

  useEffect(() => {
    if (!showCountdown) return;
    const timer = setInterval(() => {
      setCountdown(getCountdown(event.event_date));
    }, 1000);
    return () => clearInterval(timer);
  }, [event.event_date, showCountdown]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      className="card-base flex flex-col md:flex-row overflow-hidden"
      data-testid={`event-card-${index}`}
    >
      {event.banner && (
        <div className="md:w-80 aspect-video md:aspect-auto overflow-hidden flex-shrink-0">
          <img
            src={event.banner}
            alt={event.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}
      <div className="flex-1 p-6 md:p-8 flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-4 mb-4 text-sm text-white/60">
            <span className="flex items-center gap-2">
              <Calendar size={16} className="text-[#cdac69]" />
              {formatDate(event.event_date)}
            </span>
            <span className="flex items-center gap-2">
              <Clock size={16} className="text-[#cdac69]" />
              {formatTime(event.event_time)}
            </span>
            <span className="flex items-center gap-2">
              <MapPin size={16} className="text-[#cdac69]" />
              {event.location}
            </span>
          </div>
          <h3 className="text-2xl font-semibold text-white mb-3">{event.title}</h3>
          <p className="text-white/60">{truncateText(event.description, 200)}</p>
        </div>

        {showCountdown && countdown.days > 0 && (
          <div className="mt-6 flex gap-4">
            <div className="countdown-item">
              <span className="countdown-number">{countdown.days}</span>
              <span className="countdown-label">Days</span>
            </div>
            <div className="countdown-item">
              <span className="countdown-number">{countdown.hours}</span>
              <span className="countdown-label">Hours</span>
            </div>
            <div className="countdown-item">
              <span className="countdown-number">{countdown.minutes}</span>
              <span className="countdown-label">Mins</span>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}

// Single Event Page
export function EventDetailPage() {
  const { slug } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await eventsAPI.getBySlug(slug);
        setEvent(response.data);
      } catch (error) {
        console.error('Error fetching event:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [slug]);

  if (loading) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center">
        <div className="spinner" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center">
        <p className="text-white/60">Event not found</p>
      </div>
    );
  }

  return (
    <div data-testid="event-detail-page" className="pt-20">
      <section className="py-12 md:py-20">
        <div className="max-w-4xl mx-auto px-6 md:px-12">
          {event.banner && (
            <div className="aspect-video mb-8 overflow-hidden">
              <img
                src={event.banner}
                alt={event.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-4 mb-6 text-sm text-white/60">
            <span className="flex items-center gap-2">
              <Calendar size={16} className="text-[#cdac69]" />
              {formatDate(event.event_date)}
            </span>
            <span className="flex items-center gap-2">
              <Clock size={16} className="text-[#cdac69]" />
              {formatTime(event.event_time)}
            </span>
            <span className="flex items-center gap-2">
              <MapPin size={16} className="text-[#cdac69]" />
              {event.location}
            </span>
          </div>

          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">{event.title}</h1>
          
          <div className="prose max-w-none">
            <p className="text-white/70 text-lg leading-relaxed whitespace-pre-wrap">
              {event.description}
            </p>
          </div>

          <div className="mt-12 pt-8 border-t border-white/10">
            <Link to="/events" className="text-[#cdac69] hover:underline">
              ← Back to Events
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
