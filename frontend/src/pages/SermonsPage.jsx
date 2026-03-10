import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Play, Calendar, User, Search, Filter } from 'lucide-react';
import { sermonsAPI } from '../lib/api';
import { formatDate, getYouTubeEmbedUrl, truncateText } from '../lib/utils';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';

export default function SermonsPage() {
  const [sermons, setSermons] = useState([]);
  const [speakers, setSpeakers] = useState([]);
  const [seriesList, setSeriesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedSpeaker, setSelectedSpeaker] = useState('');
  const [selectedSeries, setSelectedSeries] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [sermonsRes, speakersRes, seriesRes] = await Promise.all([
        sermonsAPI.getAll(),
        sermonsAPI.getSpeakers(),
        sermonsAPI.getSeries(),
      ]);
      setSermons(sermonsRes.data || []);
      setSpeakers(speakersRes.data || []);
      setSeriesList(seriesRes.data || []);
    } catch (error) {
      console.error('Error fetching sermons:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredSermons = sermons.filter((sermon) => {
    const matchesSearch = !search || 
      sermon.title.toLowerCase().includes(search.toLowerCase()) ||
      sermon.description?.toLowerCase().includes(search.toLowerCase());
    const matchesSpeaker = !selectedSpeaker || selectedSpeaker === 'all' || sermon.speaker === selectedSpeaker;
    const matchesSeries = !selectedSeries || selectedSeries === 'all' || sermon.series === selectedSeries;
    return matchesSearch && matchesSpeaker && matchesSeries;
  });

  return (
    <div data-testid="sermons-page" className="pt-20">
      {/* Hero Section */}
      <section className="py-16 md:py-24 bg-[#111111]" data-testid="sermons-hero">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <span className="text-[#cdac69] text-sm uppercase tracking-widest mb-4 block">Messages</span>
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">Sermons</h1>
            <p className="text-xl text-white/70 max-w-2xl mx-auto">
              Explore our sermon library and grow in your faith through God's Word.
            </p>
          </motion.div>

          {/* Search & Filters */}
          <div className="flex flex-col md:flex-row gap-4 max-w-4xl mx-auto">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={20} />
              <Input
                type="text"
                placeholder="Search sermons..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-base w-full pl-12"
                data-testid="sermon-search"
              />
            </div>
            <Select value={selectedSpeaker} onValueChange={setSelectedSpeaker}>
              <SelectTrigger className="w-full md:w-48 input-base" data-testid="speaker-filter">
                <SelectValue placeholder="All Speakers" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Speakers</SelectItem>
                {speakers.map((speaker) => (
                  <SelectItem key={speaker} value={speaker}>{speaker}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedSeries} onValueChange={setSelectedSeries}>
              <SelectTrigger className="w-full md:w-48 input-base" data-testid="series-filter">
                <SelectValue placeholder="All Series" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Series</SelectItem>
                {seriesList.map((series) => (
                  <SelectItem key={series} value={series}>{series}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      {/* Sermons Grid */}
      <section className="py-16 md:py-24" data-testid="sermons-list">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="spinner" />
            </div>
          ) : filteredSermons.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-white/60 text-lg">No sermons found.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredSermons.map((sermon, index) => (
                <motion.div
                  key={sermon.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                  className="card-base group"
                  data-testid={`sermon-card-${index}`}
                >
                  <Link to={`/sermons/${sermon.slug}`}>
                    <div className="relative aspect-video overflow-hidden">
                      {sermon.thumbnail ? (
                        <img
                          src={sermon.thumbnail}
                          alt={sermon.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-[#1c1c1c] flex items-center justify-center">
                          <Play size={48} className="text-[#cdac69]" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="p-4 bg-[#cdac69] rounded-full">
                          <Play size={24} className="text-black fill-black" />
                        </div>
                      </div>
                    </div>
                    <div className="p-6">
                      <div className="flex items-center gap-4 mb-3 text-sm text-white/60">
                        <span className="flex items-center gap-1">
                          <Calendar size={14} className="text-[#cdac69]" />
                          {formatDate(sermon.sermon_date, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      </div>
                      <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-[#cdac69] transition-colors">
                        {sermon.title}
                      </h3>
                      <p className="text-white/60 text-sm mb-3 flex items-center gap-1">
                        <User size={14} className="text-[#cdac69]" />
                        {sermon.speaker}
                      </p>
                      {sermon.series && (
                        <span className="badge badge-gold">{sermon.series}</span>
                      )}
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

// Single Sermon Page Component
export function SermonDetailPage() {
  const { slug } = useParams();
  const [sermon, setSermon] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSermon = async () => {
      try {
        const response = await sermonsAPI.getBySlug(slug);
        setSermon(response.data);
      } catch (error) {
        console.error('Error fetching sermon:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchSermon();
  }, [slug]);

  if (loading) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center">
        <div className="spinner" />
      </div>
    );
  }

  if (!sermon) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center">
        <p className="text-white/60">Sermon not found</p>
      </div>
    );
  }

  return (
    <div data-testid="sermon-detail-page" className="pt-20">
      <section className="py-12 md:py-20">
        <div className="max-w-5xl mx-auto px-6 md:px-12">
          {/* Video */}
          <div className="aspect-video bg-[#121212] mb-8 overflow-hidden" data-testid="sermon-video">
            <iframe
              src={getYouTubeEmbedUrl(sermon.video_url)}
              title={sermon.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full"
            />
          </div>

          {/* Details */}
          <div className="flex flex-wrap items-center gap-4 mb-6 text-sm text-white/60">
            <span className="flex items-center gap-2">
              <Calendar size={16} className="text-[#cdac69]" />
              {formatDate(sermon.sermon_date)}
            </span>
            <span className="flex items-center gap-2">
              <User size={16} className="text-[#cdac69]" />
              {sermon.speaker}
            </span>
            {sermon.series && (
              <span className="badge badge-gold">{sermon.series}</span>
            )}
          </div>

          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">{sermon.title}</h1>
          
          {sermon.description && (
            <div className="prose max-w-none">
              <p className="text-white/70 text-lg leading-relaxed whitespace-pre-wrap">
                {sermon.description}
              </p>
            </div>
          )}

          <div className="mt-12 pt-8 border-t border-white/10">
            <Link to="/sermons" className="text-[#cdac69] hover:underline">
              ← Back to Sermons
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
