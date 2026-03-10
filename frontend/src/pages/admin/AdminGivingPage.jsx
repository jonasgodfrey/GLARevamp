import React, { useState, useEffect } from 'react';
import { Heart, Gift, Users, TrendingUp, DollarSign } from 'lucide-react';
import { toast } from 'sonner';
import { formatDate } from '../../lib/utils';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import axios from 'axios';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function AdminGivingPage() {
  const [givings, setGivings] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const token = localStorage.getItem('admin_token');
    try {
      const [givingsRes, statsRes] = await Promise.all([
        axios.get(`${API_URL}/giving/history`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${API_URL}/giving/stats`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);
      setGivings(givingsRes.data || []);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Error fetching givings:', error);
      toast.error('Failed to load giving data');
    } finally {
      setLoading(false);
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'tithe': return <Heart size={16} className="text-red-400" />;
      case 'offering': return <Gift size={16} className="text-[#cdac69]" />;
      case 'benevolent': return <Users size={16} className="text-green-400" />;
      default: return <DollarSign size={16} className="text-white/40" />;
    }
  };

  const formatAmount = (amount) => {
    return `₦${amount?.toLocaleString() || '0'}`;
  };

  return (
    <div data-testid="admin-giving-page">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Giving & Donations</h1>
        <p className="text-white/60">View and track all online giving transactions</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="spinner" />
        </div>
      ) : (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
            <div className="p-6 bg-[#121212] border border-white/5">
              <TrendingUp className="w-8 h-8 text-[#cdac69] mb-4" />
              <p className="text-2xl font-bold text-white">{formatAmount(stats?.total)}</p>
              <p className="text-white/60 text-sm">Total Received</p>
            </div>
            <div className="p-6 bg-[#121212] border border-white/5">
              <Heart className="w-8 h-8 text-red-400 mb-4" />
              <p className="text-2xl font-bold text-white">{formatAmount(stats?.tithe)}</p>
              <p className="text-white/60 text-sm">Tithes</p>
            </div>
            <div className="p-6 bg-[#121212] border border-white/5">
              <Gift className="w-8 h-8 text-[#cdac69] mb-4" />
              <p className="text-2xl font-bold text-white">{formatAmount(stats?.offering)}</p>
              <p className="text-white/60 text-sm">Offerings</p>
            </div>
            <div className="p-6 bg-[#121212] border border-white/5">
              <Users className="w-8 h-8 text-green-400 mb-4" />
              <p className="text-2xl font-bold text-white">{formatAmount(stats?.benevolent)}</p>
              <p className="text-white/60 text-sm">Benevolent</p>
            </div>
            <div className="p-6 bg-[#121212] border border-white/5">
              <DollarSign className="w-8 h-8 text-blue-400 mb-4" />
              <p className="text-2xl font-bold text-white">{stats?.total_transactions || 0}</p>
              <p className="text-white/60 text-sm">Transactions</p>
            </div>
          </div>

          {/* Transactions Table */}
          {givings.length === 0 ? (
            <div className="text-center py-20 bg-[#121212] border border-white/5">
              <DollarSign className="w-12 h-12 text-[#cdac69] mx-auto mb-4" />
              <p className="text-white/60">No giving transactions yet</p>
            </div>
          ) : (
            <div className="bg-[#121212] border border-white/5 overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>Donor</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {givings.map((giving) => (
                    <TableRow key={giving.id} data-testid={`giving-row-${giving.id}`}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getTypeIcon(giving.giving_type)}
                          <span className="capitalize text-white">{giving.giving_type}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-white/80">
                        {giving.name || 'Anonymous'}
                      </TableCell>
                      <TableCell className="text-white/60">{giving.email}</TableCell>
                      <TableCell className="text-[#cdac69] font-semibold">
                        {formatAmount(giving.amount)}
                      </TableCell>
                      <TableCell className="text-white/40 text-sm font-mono">
                        {giving.reference}
                      </TableCell>
                      <TableCell className="text-white/60">
                        {formatDate(giving.paid_at || giving.created_at, { month: 'short', day: 'numeric' })}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
