import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, ArrowRight } from 'lucide-react';
import { postsAPI } from '../lib/api';
import { formatDate, truncateText, stripHtml } from '../lib/utils';

export default function PostsPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await postsAPI.getAll({ status: 'published' });
      setPosts(response.data || []);
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div data-testid="posts-page" className="pt-20">
      {/* Hero Section */}
      <section className="py-16 md:py-24 bg-[#111111]" data-testid="posts-hero">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <span className="text-[#cdac69] text-sm uppercase tracking-widest mb-4 block">Our Blog</span>
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">Latest Posts</h1>
            <p className="text-xl text-white/70 max-w-2xl mx-auto">
              Stay updated with news, devotionals, and announcements from our church.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Posts Grid */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="spinner" />
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-white/60 text-lg">No posts yet. Check back soon!</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {posts.map((post, index) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                  className="card-base group"
                  data-testid={`post-card-${index}`}
                >
                  <Link to={`/posts/${post.slug}`}>
                    {post.featured_image && (
                      <div className="aspect-[16/10] overflow-hidden">
                        <img
                          src={post.featured_image}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    )}
                    <div className="p-6">
                      <div className="flex items-center gap-2 mb-3 text-sm text-white/60">
                        <Calendar size={14} className="text-[#cdac69]" />
                        {formatDate(post.created_at, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                      <h3 className="text-xl font-semibold text-white mb-3 group-hover:text-[#cdac69] transition-colors">
                        {post.title}
                      </h3>
                      <p className="text-white/60 text-sm mb-4">
                        {truncateText(stripHtml(post.content), 120)}
                      </p>
                      <span className="text-[#cdac69] text-sm flex items-center gap-2 group-hover:gap-3 transition-all">
                        Read More <ArrowRight size={14} />
                      </span>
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

// Single Post Page
export function PostDetailPage() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await postsAPI.getBySlug(slug);
        setPost(response.data);
      } catch (error) {
        console.error('Error fetching post:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [slug]);

  if (loading) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center">
        <div className="spinner" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center">
        <p className="text-white/60">Post not found</p>
      </div>
    );
  }

  return (
    <div data-testid="post-detail-page" className="pt-20">
      <article className="py-12 md:py-20">
        <div className="max-w-3xl mx-auto px-6 md:px-12">
          {/* Header */}
          <header className="mb-12">
            <div className="flex items-center gap-2 mb-4 text-sm text-white/60">
              <Calendar size={16} className="text-[#cdac69]" />
              {formatDate(post.created_at)}
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">{post.title}</h1>
          </header>

          {/* Featured Image */}
          {post.featured_image && (
            <div className="aspect-[16/9] mb-12 overflow-hidden">
              <img
                src={post.featured_image}
                alt={post.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Content */}
          <div className="prose prose-lg max-w-none">
            <div 
              className="text-white/80 leading-relaxed whitespace-pre-wrap"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
          </div>

          {/* Footer */}
          <footer className="mt-12 pt-8 border-t border-white/10">
            <Link to="/posts" className="text-[#cdac69] hover:underline">
              ← Back to Blog
            </Link>
          </footer>
        </div>
      </article>
    </div>
  );
}
