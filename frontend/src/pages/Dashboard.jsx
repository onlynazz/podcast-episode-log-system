import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import {
    Search, Plus, LogOut, ChevronLeft, ChevronRight,
    Calendar, Clock, Play, Edit2, Trash2, Mic2, X, Tag as TagIcon, Users, User
} from 'lucide-react';

const Dashboard = () => {
    const { user, logout, isAdmin } = useAuth();
    const [episodes, setEpisodes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterCategory, setFilterCategory] = useState('title');
    const [tagsList, setTagsList] = useState([]);
    const [guestsList, setGuestsList] = useState([]);
    const [hostsList, setHostsList] = useState([]);
    const [page, setPage] = useState(1);
    const [showForm, setShowForm] = useState(false);
    const [editingDetail, setEditingDetail] = useState(null);
    const [viewingDetail, setViewingDetail] = useState(null);
    const [showViewer, setShowViewer] = useState(false);

    useEffect(() => {
        const fetchFilters = async () => {
            try {
                const [t, g, h] = await Promise.all([api.get('/tags'), api.get('/guests'), api.get('/hosts')]);
                setTagsList(t.data.map(d => d.tagName));
                setGuestsList(g.data.map(d => d.name));
                setHostsList(h.data.map(d => d.name));
            } catch (e) {
                console.error(e);
            }
        };
        fetchFilters();
    }, []);

    const fetchEpisodes = useCallback(async () => {
        setLoading(true);
        try {
            const params = { page, limit: 10 };
            if (search) {
                if (filterCategory === 'title') params.search = search;
                if (filterCategory === 'tag') params.tag = search;
                if (filterCategory === 'guest') params.guest = search;
                if (filterCategory === 'host') params.host = search;
            }
            const res = await api.get('/episodes', { params });
            setEpisodes(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [page, search, filterCategory]);

    useEffect(() => {
        fetchEpisodes();
    }, [fetchEpisodes]);

    const handleDelete = async (id) => {
        if (!window.confirm('Strike this from the records?')) return;
        try {
            await api.delete(`/episodes/${id}`);
            fetchEpisodes();
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="min-h-screen bg-bg text-text-primary font-sans selection:bg-accent selection:text-bg">
            {/* Sticky Navigation */}
            <nav className="sticky top-0 z-50 bg-bg/80 backdrop-blur-lg border-b border-border py-6">
                <div className="max-w-6xl mx-auto px-6 flex justify-between items-end">
                    <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-3">
                            <h1 className="font-editorial text-4xl font-black tracking-tighter">PodLog</h1>
                            <div className="hidden md:block opacity-20 translate-y-1">
                                <svg width="120" height="24" viewBox="0 0 120 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <rect x="0" y="8" width="2" height="8" fill="currentColor" />
                                    <rect x="6" y="4" width="2" height="16" fill="currentColor" />
                                    <rect x="12" y="10" width="2" height="4" fill="currentColor" />
                                    <rect x="18" y="2" width="2" height="20" fill="currentColor" />
                                    <rect x="24" y="6" width="2" height="12" fill="currentColor" />
                                    <rect x="30" y="9" width="2" height="6" fill="currentColor" />
                                    <rect x="36" y="3" width="2" height="18" fill="currentColor" />
                                    <rect x="42" y="10" width="2" height="4" fill="currentColor" />
                                    <rect x="48" y="5" width="2" height="14" fill="currentColor" />
                                    <rect x="54" y="2" width="2" height="20" fill="currentColor" />
                                    <rect x="60" y="8" width="2" height="8" fill="currentColor" />
                                    <rect x="66" y="4" width="2" height="16" fill="currentColor" />
                                    <rect x="72" y="10" width="2" height="4" fill="currentColor" />
                                    <rect x="78" y="2" width="2" height="20" fill="currentColor" />
                                    <rect x="84" y="6" width="2" height="12" fill="currentColor" />
                                    <rect x="90" y="9" width="2" height="6" fill="currentColor" />
                                    <rect x="96" y="3" width="2" height="18" fill="currentColor" />
                                    <rect x="102" y="10" width="2" height="4" fill="currentColor" />
                                    <rect x="108" y="5" width="2" height="14" fill="currentColor" />
                                    <rect x="114" y="2" width="2" height="20" fill="currentColor" />
                                </svg>
                            </div>
                        </div>
                        <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-text-muted">Naz Broadcast Archive</span>
                    </div>

                    <div className="flex items-center gap-8">
                        <div className="hidden sm:flex flex-col items-end">
                            <span className="font-mono text-[9px] uppercase tracking-widest text-text-muted">Operator</span>
                            <span className="font-mono text-xs text-accent">@{user?.name?.split(' ')[0] || 'Unknown'}</span>
                        </div>
                        <button onClick={logout} className="hover:text-accent transition-colors font-mono text-[10px] uppercase tracking-widest border border-border px-3 py-1 bg-surface">
                            Disconnect
                        </button>
                    </div>
                </div>
            </nav>

            <main className="max-w-6xl mx-auto px-6 py-16">
                {/* Search and Primary Action */}
                <div className="flex flex-col md:flex-row justify-between items-center gap-10 mb-24 transition-all duration-700">
                    <div className="flex w-full md:max-w-xl gap-4 group">
                        <select
                            className="bg-transparent border-b border-border py-2 text-xs font-mono tracking-widest focus:outline-none focus:border-accent text-text-muted w-32"
                            value={filterCategory}
                            onChange={(e) => { setFilterCategory(e.target.value); setSearch(''); setPage(1); }}
                        >
                            <option value="title">TITLE</option>
                            <option value="tag">TAG</option>
                            <option value="guest">GUEST</option>
                            <option value="host">HOST</option>
                        </select>
                        <div className="relative flex-1">
                            <Search className="absolute left-0 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4 group-focus-within:text-accent transition-colors" />
                            {filterCategory === 'title' ? (
                                <input
                                    type="text"
                                    placeholder="SEARCH ARCHIVE..."
                                    className="w-full bg-transparent border-b border-border py-2 pl-8 text-xs font-mono tracking-widest focus:outline-none focus:border-accent transition-all placeholder:text-text-muted/30"
                                    value={search}
                                    onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                                />
                            ) : (
                                <select
                                    className="w-full bg-transparent border-b border-border py-2 pl-8 text-xs font-mono tracking-widest focus:outline-none focus:border-accent appearance-none text-text-primary uppercase"
                                    value={search}
                                    onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                                >
                                    <option value="">-- View All Archive --</option>
                                    {filterCategory === 'tag' && tagsList.map(t => <option key={t} value={t}>{t}</option>)}
                                    {filterCategory === 'guest' && guestsList.map(g => <option key={g} value={g}>{g}</option>)}
                                    {filterCategory === 'host' && hostsList.map(h => <option key={h} value={h}>{h}</option>)}
                                </select>
                            )}
                        </div>
                    </div>

                    {isAdmin && (
                        <button
                            onClick={() => { setEditingDetail(null); setShowForm(true); }}
                            className="w-full md:w-auto flex items-center justify-center gap-3 bg-accent text-bg px-8 py-3 font-mono text-xs font-bold uppercase tracking-widest hover:brightness-110 active:scale-95 transition-all"
                        >
                            <Plus className="w-4 h-4" />
                            Log New Record
                        </button>
                    )}
                </div>

                {/* Episode List (Stacked Layout) */}
                <div className="space-y-0">
                    {loading ? (
                        <div className="flex justify-center py-24">
                            <div className="font-mono text-[10px] animate-pulse uppercase tracking-[0.5em] text-text-muted">Retrieving Waves...</div>
                        </div>
                    ) : episodes.length === 0 ? (
                        <div className="text-center py-24 border border-dashed border-border">
                            <p className="font-editorial text-2xl italic text-text-muted">Silence in the archives.</p>
                        </div>
                    ) : (
                        episodes.map((detail, idx) => {
                            const episode = detail.detailEpisode;
                            const tags = detail.detailTags;
                            const guests = detail.detailGuests;
                            const hosts = detail.detailHosts;

                            return (
                                <div
                                    key={episode.id}
                                    className="editorial-row staggered-entry group border-b border-border p-8 md:p-10 flex flex-col md:flex-row items-center gap-8 md:gap-12 hover:bg-surface/30 cursor-pointer transition-colors"
                                    style={{ animationDelay: `${idx * 60}ms` }}
                                    onClick={() => { setViewingDetail(detail); setShowViewer(true); }}
                                >
                                    {/* Left: Large Number */}
                                    <div className="hidden md:block w-24">
                                        <span className="font-editorial text-7xl font-black text-text-muted/10 select-none">
                                            {episode.episodeNumber < 10 ? `0${episode.episodeNumber}` : episode.episodeNumber}
                                        </span>
                                    </div>

                                    {/* Center: Title & Tags/Guests/Hosts */}
                                    <div className="flex-1 flex flex-col gap-3">
                                        <div className="flex items-center gap-3 md:hidden">
                                            <span className="font-mono text-[10px] text-accent tracking-tighter">VOL. {episode.episodeNumber}</span>
                                            <div className="h-[1px] flex-1 bg-border" />
                                        </div>
                                        <div>
                                            <h2 className="font-editorial text-2xl md:text-3xl font-bold group-hover:text-accent transition-colors mb-2">
                                                <span className="hover-underline inline-block cursor-pointer">{episode.title}</span>
                                            </h2>

                                            <div className="flex flex-wrap gap-x-6 gap-y-2">
                                                {hosts.length > 0 && (
                                                    <div className="flex items-center gap-2 text-text-primary font-mono text-[10px] uppercase tracking-widest opacity-80">
                                                        <Mic2 className="w-3 h-3 text-accent" />
                                                        <span className="text-text-muted mr-1 italic">Host:</span>
                                                        {hosts.map(h => h.name).join(', ')}
                                                    </div>
                                                )}
                                                {guests.length > 0 && (
                                                    <div className="flex items-center gap-2 text-text-primary font-mono text-[10px] uppercase tracking-widest opacity-80">
                                                        <Users className="w-3 h-3 text-accent" />
                                                        <span className="text-text-muted mr-1 italic">Guest:</span>
                                                        {guests.map(g => g.name).join(', ')}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <p className="text-text-muted text-sm line-clamp-1 italic max-w-2xl opacity-60">
                                            {episode.summary}
                                        </p>

                                        {tags.length > 0 && (
                                            <div className="flex flex-wrap gap-2 mt-2">
                                                {tags.map(tag => (
                                                    <span key={tag.id} className="font-mono text-[8px] uppercase tracking-widest px-2 py-0.5 border border-border text-text-muted bg-surface/30">
                                                        #{tag.tagName}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Right: Metadata */}
                                    <div className="flex md:flex-col items-center md:items-end gap-6 md:gap-3">
                                        <div className="flex items-center gap-4 font-mono text-[10px] uppercase tracking-widest text-text-muted">
                                            <div className="flex items-center gap-1.5 backdrop-blur-sm border border-border px-2 py-0.5 whitespace-nowrap">
                                                <Calendar className="w-3 h-3" />
                                                {new Date(episode.publishDate).toLocaleDateString([], { month: 'short', day: '2-digit' })}
                                            </div>
                                            <div className="flex items-center gap-1.5 whitespace-nowrap">
                                                <Clock className="w-3 h-3" />
                                                {episode.durationMinutes}M
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4">
                                            {episode.audioUrl && (
                                                <a
                                                    href={episode.audioUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    onClick={(e) => e.stopPropagation()}
                                                    className="font-mono text-[9px] px-2 py-0.5 border border-border bg-surface text-text-primary hover:text-accent hover:border-accent uppercase tracking-widest flex items-center gap-1 transition-all"
                                                >
                                                    <Play className="w-2.5 h-2.5" />
                                                    Listen
                                                </a>
                                            )}
                                            {isAdmin && (
                                                <div className="flex gap-2">
                                                    <button onClick={(e) => { e.stopPropagation(); setEditingDetail(detail); setShowForm(true); }} className="p-1 hover:text-accent border border-transparent hover:border-border transition-all">
                                                        <Edit2 className="w-3.5 h-3.5" />
                                                    </button>
                                                    <button onClick={(e) => { e.stopPropagation(); handleDelete(episode.id); }} className="p-1 hover:text-red-500 border border-transparent hover:border-border transition-all">
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>

                {/* Pagination */}
                <div className="mt-24 flex justify-between items-center font-mono text-[9px] uppercase tracking-[0.4em] text-text-muted border-t border-border pt-8">
                    <button
                        disabled={page === 1}
                        onClick={() => setPage(page - 1)}
                        className="flex items-center gap-3 hover:text-accent disabled:opacity-10 transition-colors"
                    >
                        <ChevronLeft className="w-4 h-4" /> Previous Folio
                    </button>
                    <span>Page {page}</span>
                    <button
                        disabled={episodes.length < 10}
                        onClick={() => setPage(page + 1)}
                        className="flex items-center gap-3 hover:text-accent disabled:opacity-10 transition-colors"
                    >
                        Next Folio <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            </main>

            {/* Modal for Episode Form (Themed minimal) */}
            {showForm && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-bg/90 backdrop-blur-sm">
                    <div className="bg-surface w-full max-w-2xl p-12 border border-border staggered-entry max-h-[95vh] overflow-y-auto">
                        <div className="flex justify-between items-start mb-12">
                            <div>
                                <span className="font-mono text-[10px] text-accent uppercase tracking-[0.3em]">Record Entry</span>
                                <h2 className="font-editorial text-4xl mt-2">{editingDetail ? 'Sync Audio Log' : 'Initialize Record'}</h2>
                            </div>
                            <button onClick={() => setShowForm(false)} className="hover:rotate-90 transition-transform p-1">
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                        <EpisodeForm
                            detail={editingDetail}
                            onClose={() => setShowForm(false)}
                            onSuccess={() => { setShowForm(false); fetchEpisodes(); }}
                        />
                    </div>
                </div>
            )}
            {/* Modal for Episode Viewer */}
            {showViewer && viewingDetail && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-bg/90 backdrop-blur-sm" onClick={() => setShowViewer(false)}>
                    <div className="bg-surface w-full max-w-3xl p-12 border border-border staggered-entry max-h-[95vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-start mb-12 border-b border-border pb-6">
                            <div>
                                <span className="font-mono text-[10px] text-accent uppercase tracking-[0.3em]">Detailed Reading Record</span>
                            </div>
                            <button onClick={() => setShowViewer(false)} className="hover:rotate-90 transition-transform p-1">
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                        <EpisodeViewer detail={viewingDetail} onClose={() => setShowViewer(false)} />
                    </div>
                </div>
            )}
        </div>
    );
};

const EpisodeViewer = ({ detail, onClose }) => {
    if (!detail) return null;
    const episode = detail.detailEpisode;
    const tags = detail.detailTags;
    const guests = detail.detailGuests;
    const hosts = detail.detailHosts;

    return (
        <div className="space-y-8 font-mono text-xs">
            <div className="flex items-center flex-wrap gap-4 text-text-muted mb-4 uppercase tracking-widest">
                <span>VOL. {episode.episodeNumber < 10 ? `0${episode.episodeNumber}` : episode.episodeNumber}</span>
                <span className="w-1 h-1 bg-border rounded-full" />
                <span>{new Date(episode.publishDate).toLocaleDateString([], { month: 'short', day: '2-digit', year: 'numeric' })}</span>
                <span className="w-1 h-1 bg-border rounded-full" />
                <span>{episode.durationMinutes} MIN</span>
            </div>

            <h2 className="font-editorial text-4xl md:text-5xl font-bold leading-tight">
                {episode.title}
            </h2>

            <div className="flex flex-wrap gap-x-8 gap-y-4 py-6 border-y border-border">
                {hosts.length > 0 && (
                    <div className="space-y-2">
                        <span className="text-[9px] uppercase tracking-[0.2em] text-text-muted block">Broadcasters</span>
                        <div className="flex flex-wrap gap-2 text-sm">{hosts.map(h => <span key={h.id} className="text-accent">{h.name}</span>)}</div>
                    </div>
                )}
                {guests.length > 0 && (
                    <div className="space-y-2">
                        <span className="text-[9px] uppercase tracking-[0.2em] text-text-muted block">Guests</span>
                        <div className="flex flex-wrap gap-2 text-sm">{guests.map(g => <span key={g.id} className="text-accent">{g.name}</span>)}</div>
                    </div>
                )}
            </div>

            <div className="space-y-4">
                <span className="text-[9px] uppercase tracking-[0.2em] text-text-muted block">Editorial Summary</span>
                <p className="text-sm leading-relaxed opacity-80 whitespace-pre-wrap">{episode.summary}</p>
            </div>

            {tags.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-6">
                    {tags.map(tag => (
                        <span key={tag.id} className="font-mono text-[9px] uppercase tracking-widest px-3 py-1 border border-border text-text-muted bg-surface/30">
                            #{tag.tagName}
                        </span>
                    ))}
                </div>
            )}

            <div className="flex justify-between items-center pt-10 border-t border-border mt-12">
                {episode.audioUrl ? (
                    <a
                        href={episode.audioUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={e => e.stopPropagation()}
                        className="bg-accent text-bg px-8 py-3 font-bold uppercase tracking-[0.3em] hover:brightness-110 active:scale-95 transition-all text-[10px] flex items-center gap-3"
                    >
                        <Play className="w-3 h-3" /> Transmit Audio
                    </a>
                ) : (
                    <span className="text-text-muted font-mono text-[10px] uppercase tracking-widest">No audio signal found</span>
                )}
                
                <button type="button" onClick={onClose} className="hover:text-amber-200 transition-colors uppercase tracking-[0.2em] text-[10px] border border-border px-6 py-2">Close Archive</button>
            </div>
        </div>
    );
};

const EpisodeForm = ({ detail, onClose, onSuccess }) => {
    const episode = detail?.detailEpisode;
    const [title, setTitle] = useState(episode?.title || '');
    const [num, setNum] = useState(episode?.episodeNumber || '');
    const [date, setDate] = useState(episode?.publishDate ? episode.publishDate.split('T')[0] : '');
    const [duration, setDuration] = useState(episode?.durationMinutes || '');
    const [summary, setSummary] = useState(episode?.summary || '');
    const [audioUrl, setAudioUrl] = useState(episode?.audioUrl || '');
    const [tags, setTags] = useState(detail?.detailTags.map(t => t.tagName).join(', ') || '');
    const [guests, setGuests] = useState(detail?.detailGuests.map(g => g.name).join(', ') || '');
    const [hosts, setHosts] = useState(detail?.detailHosts.map(h => h.name).join(', ') || '');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const payload = {
            reqEpisode: {
                title,
                episodeNumber: parseInt(num),
                publishDate: new Date(date).toISOString(),
                durationMinutes: parseInt(duration),
                summary,
                audioUrl
            },
            reqTags: tags.split(',').map(t => t.trim()).filter(t => t !== ''),
            reqGuests: guests.split(',').map(g => g.trim()).filter(g => g !== ''),
            reqHosts: hosts.split(',').map(h => h.trim()).filter(h => h !== '')
        };

        try {
            if (episode) {
                await api.put(`/episodes/${episode.id}`, payload);
            } else {
                await api.post('/episodes', payload);
            }
            onSuccess();
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-8 font-mono text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="md:col-span-2">
                    <label className="block text-[9px] uppercase tracking-[0.2em] text-text-muted mb-3">Episode_Title</label>
                    <input
                        required
                        type="text"
                        className="w-full bg-transparent border-b border-border py-2 focus:outline-none focus:border-accent transition-all placeholder:text-text-muted/20"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                    />
                </div>
                <div>
                    <label className="block text-[9px] uppercase tracking-[0.2em] text-text-muted mb-3">Folio_Number</label>
                    <input
                        required
                        type="number"
                        className="w-full bg-transparent border-b border-border py-2 focus:outline-none focus:border-accent transition-all"
                        value={num}
                        onChange={(e) => setNum(e.target.value)}
                    />
                </div>
                <div>
                    <label className="block text-[9px] uppercase tracking-[0.2em] text-text-muted mb-3">Duration (Min)</label>
                    <input
                        required
                        type="number"
                        className="w-full bg-transparent border-b border-border py-2 focus:outline-none focus:border-accent transition-all"
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                    />
                </div>
                <div>
                    <label className="block text-[9px] uppercase tracking-[0.2em] text-text-muted mb-3">Broadcaster_Hosts (Comma Separated)</label>
                    <input
                        type="text"
                        className="w-full bg-transparent border-b border-border py-2 focus:outline-none focus:border-accent transition-all"
                        value={hosts}
                        onChange={(e) => setHosts(e.target.value)}
                        placeholder="E.G. HOST ALPHA, HOST BETA"
                    />
                </div>
                <div>
                    <label className="block text-[9px] uppercase tracking-[0.2em] text-text-muted mb-3">Broadcaster_Guests (Comma Separated)</label>
                    <input
                        type="text"
                        className="w-full bg-transparent border-b border-border py-2 focus:outline-none focus:border-accent transition-all"
                        value={guests}
                        onChange={(e) => setGuests(e.target.value)}
                        placeholder="E.G. JOHN DOE, JANE SMITH"
                    />
                </div>
                <div>
                    <label className="block text-[9px] uppercase tracking-[0.2em] text-text-muted mb-3">Keywords_Tags (Comma Separated)</label>
                    <input
                        type="text"
                        className="w-full bg-transparent border-b border-border py-2 focus:outline-none focus:border-accent transition-all"
                        value={tags}
                        onChange={(e) => setTags(e.target.value)}
                        placeholder="E.G. TECH, ARCHIVE, GHOST"
                    />
                </div>
                <div>
                    <label className="block text-[9px] uppercase tracking-[0.2em] text-text-muted mb-3">Broadcast_Date</label>
                    <input
                        required
                        type="date"
                        className="w-full bg-transparent border-b border-border py-2 focus:outline-none focus:border-accent transition-all invert brightness-200 contrast-0 grayscale"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                    />
                </div>
                <div>
                    <label className="block text-[9px] uppercase tracking-[0.2em] text-text-muted mb-3">Audio_URL</label>
                    <input
                        type="url"
                        className="w-full bg-transparent border-b border-border py-2 focus:outline-none focus:border-accent transition-all"
                        value={audioUrl}
                        onChange={(e) => setAudioUrl(e.target.value)}
                    />
                </div>
                <div className="md:col-span-2">
                    <label className="block text-[9px] uppercase tracking-[0.2em] text-text-muted mb-3">Editorial_Summary</label>
                    <textarea
                        rows="3"
                        className="w-full bg-transparent border border-border p-4 focus:outline-none focus:border-accent transition-all resize-none"
                        value={summary}
                        onChange={(e) => setSummary(e.target.value)}
                    />
                </div>
            </div>
            <div className="flex justify-end gap-6 pt-10">
                <button type="button" onClick={onClose} className="hover:text-amber-200 transition-colors uppercase tracking-[0.2em]">Discard</button>
                <button
                    type="submit"
                    disabled={loading}
                    className="bg-accent text-bg px-10 py-4 font-bold uppercase tracking-[0.3em] hover:brightness-110 active:scale-95 transition-all disabled:opacity-50"
                >
                    {loading ? 'Transmitting...' : (episode ? 'Commit Change' : 'Finalize Record')}
                </button>
            </div>
        </form>
    );
};

export default Dashboard;
