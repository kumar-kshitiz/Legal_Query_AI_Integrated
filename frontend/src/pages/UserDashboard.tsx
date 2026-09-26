import { useEffect, useState } from "react";
import { 
  Search, 
  Filter, 
  ArrowUpDown, 
  ExternalLink, 
  Clock, 
  Inbox,
  AlertCircle,
  TrendingUp
} from "lucide-react";
import Layout from "../components/Layout";
import Footer from "../components/Footer";
import { Card, CardContent } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { fetchMyQueries } from "../lib/query.api";
import type { QueryItem } from "../lib/query.api";
import { useNavigate } from "react-router-dom";

const UserDashboard = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortOrder, setSortOrder] = useState("desc");
  const [queries, setQueries] = useState<QueryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchMyQueries();
        if (mounted) setQueries(data || []);
      } catch (err: any) {
        if (mounted) setError("Failed to load your queries. Please try again later.");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => { mounted = false; };
  }, []);

  const statusOptions = [
    { key: "All", label: "All Tickets" },
    { key: "pending", label: "Awaiting Response" },
    { key: "in progress", label: "In Progress" },
    { key: "answered", label: "Answered" },
    { key: "closed", label: "Closed" },
  ];

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "answered": return "bg-emerald-50 text-emerald-700 border-emerald-100";
      case "in progress": return "bg-sky-50 text-sky-700 border-sky-100";
      case "pending": return "bg-amber-50 text-amber-700 border-amber-100";
      case "closed": return "bg-slate-100 text-slate-500 border-slate-200";
      default: return "bg-slate-50 text-slate-600 border-slate-100";
    }
  };

  const filteredQueries = queries
    .filter((q) => {
      const matchesSearch = q.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            q.question?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === "All" || q.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();
      return sortOrder === "desc" ? dateB - dateA : dateA - dateB;
    });

  const stats = {
    total: queries.length,
    open: queries.filter(q => q.status !== 'closed').length,
    answered: queries.filter(q => q.status === 'answered').length
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#4FC1FF] via-[#FFFFFF] to-[#33405B] font-['Kumbh_Sans']">
      <Layout activeTab="Dashboard">
        <div className="max-w-7xl mx-auto px-4 py-12">
          
          {/* WELCOME & STATS */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 mb-12">
            <div className="text-left">
              <h1 className="text-[#242F46] font-bold text-4xl md:text-5xl leading-tight mb-2">
                Support Dashboard
              </h1>
              <p className="text-[#4580A1] text-lg opacity-80 font-medium">
                Manage and track your legal consultations in one place.
              </p>
            </div>
            
            <div className="flex gap-4">
              {[
                { label: 'Total Tickets', value: stats.total, icon: Inbox, color: "text-[#4FC1FF]" },
                { label: 'Active Issues', value: stats.open, icon: Clock, color: "text-amber-500" },
              ].map((s, i) => (
                <Card key={i} className="bg-white/80 backdrop-blur-sm border-none shadow-[0_4px_15.7px_rgba(0,0,0,0.08)] rounded-[22px] px-6 py-4 flex items-center gap-5">
                  <div className={`p-3 bg-white rounded-xl shadow-sm ${s.color}`}><s.icon size={24} /></div>
                  <div>
                    <p className="text-[11px] font-bold text-[#4580A1] uppercase tracking-widest">{s.label}</p>
                    <p className="text-2xl font-bold text-[#242F46]">{s.value}</p>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* FILTERS TOOLBAR */}
          <Card className="rounded-[27px] bg-white border-none shadow-[0_8px_30px_rgba(0,0,0,0.05)] p-4 mb-8 flex flex-col lg:flex-row gap-4 items-center">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search by subject or content..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-2xl bg-gray-50 border border-transparent focus:bg-white focus:ring-2 focus:ring-[#4FC1FF]/20 focus:border-[#4FC1FF]/30 outline-none transition-all text-[#242F46]"
              />
            </div>

            <div className="flex gap-3 w-full lg:w-auto">
              <div className="relative flex-1 lg:flex-none">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                <select 
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="pl-9 pr-8 py-3 bg-gray-50 border border-transparent rounded-2xl text-sm font-bold text-[#242F46] outline-none hover:bg-gray-100 cursor-pointer w-full transition-colors"
                >
                  {statusOptions.map(opt => <option key={opt.key} value={opt.key}>{opt.label}</option>)}
                </select>
              </div>

              <Button 
                variant="outline"
                onClick={() => setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc')}
                className="px-6 py-3 rounded-2xl text-sm font-bold flex items-center gap-2 h-auto"
              >
                <ArrowUpDown size={14} />
                {sortOrder === 'desc' ? 'Newest' : 'Oldest'}
              </Button>
            </div>
          </Card>

          {/* QUERY LIST */}
          <div className="space-y-5">
            {loading ? (
              <div className="flex flex-col items-center py-20 gap-4">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#4FC1FF]/20 border-b-[#4FC1FF]"></div>
                <p className="text-[#4580A1] font-medium">Fetching your records...</p>
              </div>
            ) : error ? (
              <Card className="bg-red-50/50 border border-red-100 p-12 rounded-[27px] text-center">
                <AlertCircle className="mx-auto text-red-400 mb-3" size={40} />
                <p className="text-red-700 font-bold text-lg">{error}</p>
              </Card>
            ) : filteredQueries.length === 0 ? (
              <Card className="bg-white/60 border-2 border-dashed border-gray-200 py-20 rounded-[27px] text-center">
                <Inbox className="mx-auto text-gray-300 mb-4" size={56} strokeWidth={1} />
                <p className="text-[#4580A1] font-bold text-xl">No consultations found.</p>
                <p className="text-gray-400 mt-1">Try adjusting your filters or start a new query.</p>
              </Card>
            ) : (
              filteredQueries.map((q) => (
                <div
                  key={q._id}
                  onClick={() => navigate(`/queries?queryId=${q._id}`)}
                  className="group relative"
                >
                  <Card className="rounded-[27px] bg-white border-none shadow-[0_4px_15.7px_rgba(0,0,0,0.05)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.12)] transition-all duration-300 cursor-pointer overflow-hidden">
                    <CardContent className="p-8">
                      <div className="flex flex-col md:flex-row justify-between md:items-center gap-6">
                        <div className="space-y-3 flex-1">
                          <div className="flex items-center gap-3">
                             <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest border ${getStatusConfig(q.status)}`}>
                                {statusOptions.find(s => s.key === q.status)?.label || q.status}
                             </span>
                             <span className="text-[11px] font-bold text-gray-400 flex items-center gap-1">
                               <Clock size={12} /> {q.createdAt ? new Date(q.createdAt).toLocaleDateString() : "-"}
                             </span>
                          </div>
                          
                          <h3 className="text-2xl font-bold text-[#242F46] group-hover:text-[#4FC1FF] transition-colors leading-tight">
                            {q.subject || "Legal Inquiry"}
                          </h3>
                          
                          <p className="text-gray-500 text-base line-clamp-1 italic font-medium opacity-80">
                            "{q.question}"
                          </p>
                        </div>

                        <div className="flex items-center gap-3 self-end md:self-center">
                           <div className="flex items-center gap-2 text-[#4FC1FF] font-bold text-sm bg-[#4FC1FF]/5 px-4 py-2 rounded-xl group-hover:bg-[#4FC1FF] group-hover:text-white transition-all">
                            <span>Open Ticket</span>
                            <ExternalLink size={14} />
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))
            )}
          </div>
        </div>
      </Layout>
      <Footer />
    </div>
  );
};

export default UserDashboard;