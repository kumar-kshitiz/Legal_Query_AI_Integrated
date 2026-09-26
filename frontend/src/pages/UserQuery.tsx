import { useEffect, useRef, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  Send,
  MessageSquare,
  Clock,
  CheckCircle2,
  CircleDot,
  XCircle,
  Search,
  PlusCircle,
  ArrowRight,
  ChevronRight,
  Lock,
  MoreVertical
} from "lucide-react";
import Layout from "../components/Layout";
import Footer from "../components/Footer";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { getSocket } from "../lib/socket.client";
import type { QueryItem } from "../lib/query.api";
import { fetchMyQueries } from "../lib/query.api";

const socket = getSocket();

interface ChatMessage {
  _id: string;
  queryId: string;
  senderRole: "Client" | "Admin";
  message: string;
  createdAt: string;
}

const StatusBadge = ({ status }: { status: string }) => {
  const configs: Record<string, { color: string; icon: any }> = {
    answered: { color: "bg-emerald-50 text-emerald-600 border-emerald-100", icon: CheckCircle2 },
    "in progress": { color: "bg-blue-50 text-blue-600 border-blue-100", icon: CircleDot },
    pending: { color: "bg-amber-50 text-amber-600 border-amber-100", icon: Clock },
    closed: { color: "bg-slate-50 text-slate-500 border-slate-200", icon: XCircle },
  };
  const config = configs[status] || configs.pending;
  const Icon = config.icon;

  return (
    <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border uppercase tracking-tight ${config.color}`}>
      <Icon size={13} />
      {status}
    </span>
  );
};

const UserQuery = () => {
  const navigate = useNavigate();
  const [queries, setQueries] = useState<QueryItem[]>([]);
  const [query, setQuery] = useState<QueryItem | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messageInput, setMessageInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const queryId = searchParams.get("queryId");

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchMyQueries();
        setQueries(data || []);
      } catch (err) { 
        console.error("Failed to load queries", err); 
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (!queries.length) return;
    const matched = queryId ? queries.find((q) => q._id === queryId) : queries.find((q) => q.status !== "closed");
    setQuery(matched || queries[0]);
    setMessages([]);
  }, [queryId, queries]);

  useEffect(() => {
    if (!query) return;
    if (!socket.connected) {
      socket.connect();
      socket.emit("connect_user");
    }
    socket.emit("fetch_history", { queryId: query._id });
    const handleHistory = (payload: any) => {
      const chats = Array.isArray(payload) ? payload : payload?.chats;
      if (Array.isArray(chats)) setMessages(chats);
    };
    const handleReceive = (msg: ChatMessage) => {
      if (msg.queryId === query._id) {
        setMessages((prev) => prev.some((m) => m._id === msg._id) ? prev : [...prev, msg]);
      }
    };
    socket.on("chat_history", handleHistory);
    socket.on("receive_message", handleReceive);
    return () => {
      socket.off("chat_history", handleHistory);
      socket.off("receive_message", handleReceive);
    };
  }, [query]);

  // useEffect(() => {
  //   messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  // }, [messages]);

  const lastMessage = messages[messages.length - 1];
  const canUserReply = query && query.status !== "closed" && lastMessage && lastMessage.senderRole === "Admin";

  const sendMessage = () => {
    if (!messageInput.trim() || !query || query.status === "closed" || !canUserReply) return;
    const tempMsg: ChatMessage = {
      _id: `temp-${Date.now()}`,
      queryId: query._id,
      senderRole: "Client",
      message: messageInput,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempMsg]);
    socket.emit("send_message", { queryId: query._id, message: messageInput });
    setMessageInput("");
  };

  const filteredQueries = queries.filter((q) => q.subject.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="min-h-screen bg-[#F1F5F9] font-['Kumbh_Sans'] flex flex-col">
      <Layout activeTab="Responses">
        <div className="flex-1 max-w-7xl mx-auto px-4 py-6 w-full flex flex-col">
          {/* Dashboard Header */}
          <div className="flex justify-between items-end mb-6">
            <div>
              <h1 className="text-[#1E293B] font-extrabold text-3xl tracking-tight mb-1">Legal Support Central</h1>
              <p className="text-[#64748B] text-sm font-medium">Manage your active cases and consult with experts.</p>
            </div>
            {queries.length > 0 && (
               <Button 
                onClick={() => navigate("/ask-query")}
                className="hidden md:flex items-center gap-2 bg-[#242F46] hover:bg-[#33405B] text-white px-5 rounded-xl h-11"
               >
                 <PlusCircle size={18} /> New Query
               </Button>
            )}
          </div>

          {loading ? (
            <div className="flex-1 flex items-center justify-center">
               <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#4FC1FF]"></div>
            </div>
          ) : queries.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center animate-in fade-in slide-in-from-bottom-4 duration-700">
              <Card className="max-w-md w-full rounded-[32px] bg-white border border-slate-200 shadow-2xl shadow-slate-200/50 p-10 text-center relative overflow-hidden">
                <div className="bg-slate-50 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6">
                  <MessageSquare size={36} className="text-[#4FC1FF]" />
                </div>
                <h2 className="text-2xl font-bold text-[#1E293B] mb-2">Start a conversation</h2>
                <p className="text-[#64748B] text-sm mb-8 px-4">Submit your legal query to our consultants. We typically respond within 24 hours.</p>
                <Button
                  onClick={() => navigate("/ask-query")}
                  className="w-full h-14 bg-[#242F46] text-white rounded-2xl flex items-center justify-center gap-2 text-base font-bold transition-all hover:scale-[1.02]"
                >
                  Ask Your First Query <ArrowRight size={18} />
                </Button>
              </Card>
            </div>
          ) : (
            <div className="flex-1 flex flex-col lg:flex-row gap-5 h-[calc(100vh-220px)] overflow-hidden">
              
              {/* --- PROFESSIONAL SIDEBAR --- */}
              <div className="w-full lg:w-[360px] flex flex-col gap-4">
                <Card className="flex-1 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col overflow-hidden">
                  <div className="p-4 border-b border-slate-100 bg-slate-50/50">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
                      <input
                        type="text"
                        placeholder="Filter queries..."
                        className="w-full pl-9 pr-4 py-2.5 text-xs bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-[#4FC1FF]/20 transition-all font-medium"
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-1.5">
                    {filteredQueries.map((q) => (
                      <button
                        key={q._id}
                        onClick={() => setSearchParams({ queryId: q._id })}
                        className={`w-full text-left p-4 rounded-2xl transition-all relative group ${
                          query?._id === q._id
                            ? "bg-[#F8FAFC] border border-slate-200 shadow-sm"
                            : "hover:bg-slate-50 border border-transparent"
                        }`}
                      >
                        {query?._id === q._id && (
                          <div className="absolute left-0 top-4 bottom-4 w-1 bg-[#242F46] rounded-r-full" />
                        )}
                        <div className="flex justify-between items-start mb-1">
                          <p className={`text-sm font-bold truncate max-w-[180px] ${query?._id === q._id ? "text-[#242F46]" : "text-[#475569]"}`}>
                            {q.subject}
                          </p>
                          <span className="text-[10px] text-slate-400 font-semibold uppercase">
                            {q.createdAt ? new Date(q.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' }) : ""}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                           <div className={`w-1.5 h-1.5 rounded-full ${q.status === 'answered' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                           <span className="text-[11px] font-bold text-slate-500 uppercase tracking-tight">{q.status}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </Card>
              </div>

              {/* --- PROFESSIONAL CHAT SECTION --- */}
              <Card className="flex-1 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col overflow-hidden">
                {query ? (
                  <>
                    <header className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-white z-10">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-[#242F46]">
                          <MessageSquare size={20} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h2 className="font-bold text-[#1E293B] text-base leading-none">{query.subject}</h2>
                            <ChevronRight size={14} className="text-slate-300" />
                            <span className="text-xs font-bold text-[#64748B]">{query.issueCategory}</span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-1 font-semibold uppercase tracking-wider">ID: {query._id.slice(-8)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <StatusBadge status={query.status} />
                        <button className="p-2 hover:bg-slate-50 rounded-lg text-slate-400 transition-colors">
                          <MoreVertical size={18} />
                        </button>
                      </div>
                    </header>

                    {/* Chat Area */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#FCFDFE] custom-scrollbar">
                      {messages.map((m, idx) => {
                        const isUser = m.senderRole === "Client";
                        return (
                          <div key={m._id} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                            <div className={`max-w-[70%] group ${isUser ? "text-right" : "text-left"}`}>
                              <div className={`relative px-5 py-3.5 text-[13.5px] leading-relaxed shadow-sm transition-all duration-300 ${
                                isUser 
                                  ? "bg-[#242F46] text-white rounded-2xl rounded-tr-none" 
                                  : "bg-white text-[#334155] rounded-2xl rounded-tl-none border border-slate-200"
                              }`}>
                                {m.message}
                              </div>
                              <div className={`flex items-center gap-2 mt-2 ${isUser ? "justify-end" : "justify-start"}`}>
                                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">
                                  {m.senderRole} • {m.createdAt ? new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                      <div ref={messagesEndRef} />
                    </div>

                    {/* Chat Footer / Input */}
                    <footer className="p-5 bg-white border-t border-slate-100">
                      <div className={`relative rounded-2xl border transition-all duration-300 flex flex-col ${
                        canUserReply ? "border-slate-200 focus-within:border-[#4FC1FF] focus-within:ring-4 focus-within:ring-[#4FC1FF]/5" : "border-slate-100 bg-slate-50/50"
                      }`}>
                        <textarea
                          rows={2}
                          value={messageInput}
                          onChange={(e) => setMessageInput(e.target.value)}
                          disabled={!canUserReply}
                          placeholder={query.status === "closed" ? "Case is closed" : canUserReply ? "Compose your response..." : "Wait for an admin response to reply..."}
                          className="w-full bg-transparent p-4 text-sm outline-none resize-none placeholder:text-slate-400 font-medium"
                        />
                        <div className="flex items-center justify-between p-3 border-t border-slate-50">
                           <div className="flex items-center gap-2 px-2 text-slate-400">
                              {canUserReply ? (
                                <CircleDot size={14} className="text-emerald-500" />
                              ) : (
                                <Lock size={14} />
                              )}
                              <span className="text-[10px] font-bold uppercase tracking-wider">
                                {canUserReply ? "Active" : "Input Locked"}
                              </span>
                           </div>
                           <Button
                            onClick={sendMessage}
                            disabled={!canUserReply || !messageInput.trim()}
                            className={`h-10 px-6 rounded-xl flex items-center gap-2 transition-all ${
                              canUserReply ? "bg-[#242F46] text-white hover:shadow-lg" : "bg-slate-200 text-slate-400"
                            }`}
                          >
                            <span className="text-xs font-bold">Send Message</span>
                            <Send size={14} />
                          </Button>
                        </div>
                      </div>
                    </footer>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-slate-300 gap-4 bg-slate-50/30">
                    <div className="p-6 bg-white rounded-3xl shadow-sm border border-slate-100">
                       <MessageSquare size={40} className="opacity-40" />
                    </div>
                    <p className="font-bold text-sm text-slate-400 tracking-tight">Select a case to view conversation</p>
                  </div>
                )}
              </Card>
            </div>
          )}
        </div>
        <style>{`
          .custom-scrollbar::-webkit-scrollbar {
            width: 4px;
          }
          .custom-scrollbar::-webkit-scrollbar-track {
            background: transparent;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: #E2E8F0;
            border-radius: 10px;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover {
            background: #CBD5E1;
          }
        `}</style>
      </Layout>
      <Footer />
    </div>
  );
};

export default UserQuery;