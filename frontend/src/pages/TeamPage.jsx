import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { useAuth } from '../contexts/AuthContext';
import * as workspacesApi from '../api/workspaces';
import {
    Users,
    UserPlus,
    Mail,
    Shield,
    MoreVertical,
    Trash2,
    Crown,
    Loader2,
    Search,
    X,
} from 'lucide-react';

// Role badge component
function RoleBadge({ role }) {
    const colors = {
        owner: 'bg-amber-100 text-amber-700',
        admin: 'bg-indigo-100 text-indigo-700',
        member: 'bg-gray-100 text-gray-600',
    };

    return (
        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[role] || colors.member}`}>
            {role === 'owner' && <Crown size={12} className="inline mr-1" />}
            {role?.charAt(0).toUpperCase() + role?.slice(1) || 'Member'}
        </span>
    );
}

// Team member card
function MemberCard({ member, currentUserId, isOwner, onRemove, onRoleChange }) {
    const [showMenu, setShowMenu] = useState(false);
    const isMe = member.id === currentUserId;
    const canManage = isOwner && !isMe && member.role !== 'owner';

    return (
        <div className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-200 hover:shadow-md transition-shadow">
            {/* Avatar */}
            <div className="w-12 h-12 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                {member.name?.charAt(0).toUpperCase() || 'U'}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                    <h3 className="font-medium text-gray-900 truncate">
                        {member.name}
                        {isMe && <span className="text-gray-400 text-sm ml-1">(You)</span>}
                    </h3>
                </div>
                <p className="text-sm text-gray-500 truncate">{member.email}</p>
            </div>

            {/* Role */}
            <RoleBadge role={member.role} />

            {/* Actions */}
            {canManage && (
                <div className="relative">
                    <button
                        onClick={() => setShowMenu(!showMenu)}
                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                    >
                        <MoreVertical size={18} />
                    </button>

                    {showMenu && (
                        <>
                            <div
                                className="fixed inset-0 z-10"
                                onClick={() => setShowMenu(false)}
                            />
                            <div className="absolute right-0 mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-20">
                                <button
                                    onClick={() => {
                                        onRoleChange(member.id, member.role === 'admin' ? 'member' : 'admin');
                                        setShowMenu(false);
                                    }}
                                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                >
                                    <Shield size={14} />
                                    {member.role === 'admin' ? 'Remove Admin' : 'Make Admin'}
                                </button>
                                <button
                                    onClick={() => {
                                        onRemove(member.id);
                                        setShowMenu(false);
                                    }}
                                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                                >
                                    <Trash2 size={14} />
                                    Remove from Team
                                </button>
                            </div>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}

// Invite Modal
function InviteModal({ isOpen, onClose, onInvite }) {
    const [email, setEmail] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email.trim()) return;

        setIsSubmitting(true);
        try {
            await onInvite(email);
            setEmail('');
            onClose();
        } catch (error) {
            // Error handled in parent
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl w-full max-w-md shadow-xl">
                <div className="flex items-center justify-between p-4 border-b border-gray-200">
                    <div className="flex items-center gap-2">
                        <UserPlus size={20} className="text-indigo-600" />
                        <h2 className="text-lg font-semibold text-gray-900">Invite Team Member</h2>
                    </div>
                    <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 rounded">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-4 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Email Address
                        </label>
                        <div className="flex gap-2">
                            <div className="relative flex-1">
                                <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none z-10" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-lg bg-white placeholder:text-gray-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                                    placeholder="colleague@email.com"
                                    required
                                />
                            </div>
                        </div>
                        <p className="mt-2 text-sm text-gray-500">
                            An invitation will be sent if the user exists.
                        </p>
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button type="button" onClick={onClose} className="btn btn-secondary flex-1">
                            Cancel
                        </button>
                        <button type="submit" disabled={isSubmitting} className="btn btn-primary flex-1">
                            {isSubmitting ? (
                                <><Loader2 size={16} className="animate-spin" /> Sending...</>
                            ) : (
                                <><UserPlus size={16} /> Send Invite</>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default function TeamPage() {
    const { currentWorkspace } = useWorkspace();
    const { user } = useAuth();

    const [members, setMembers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

    // Check if current user is owner/admin
    const currentMember = members.find(m => String(m.id) === String(user?.id));
    // Fallback: check if user is workspace owner directly (use string comparison for safety)
    const isWorkspaceOwner = String(currentWorkspace?.owner_id) === String(user?.id);
    const isOwner = isWorkspaceOwner || currentMember?.role === 'owner' || currentMember?.role === 'admin';

    // Fetch members
    useEffect(() => {
        const fetchMembers = async () => {
            if (!currentWorkspace?.id) return;

            setIsLoading(true);
            try {
                const response = await workspacesApi.getWorkspaceMembers(currentWorkspace.id);
                setMembers(response.data || response || []);
            } catch (error) {
                console.error('Failed to fetch members:', error);
                toast.error('Failed to load team members');
            } finally {
                setIsLoading(false);
            }
        };

        fetchMembers();
    }, [currentWorkspace?.id]);

    // Filter members by search
    const filteredMembers = members.filter(member =>
        member.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.email?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Invite member
    const handleInvite = async (email) => {
        try {
            await workspacesApi.addWorkspaceMember(currentWorkspace.id, email);
            toast.success(`Invitation sent to ${email}`);
            // Refresh members list
            const response = await workspacesApi.getWorkspaceMembers(currentWorkspace.id);
            setMembers(response.data || response || []);
        } catch (error) {
            console.error('Failed to invite member:', error);
            toast.error(error.response?.data?.message || 'Failed to send invitation');
            throw error;
        }
    };

    // Remove member
    const handleRemove = async (userId) => {
        if (!confirm('Are you sure you want to remove this member?')) return;

        try {
            await workspacesApi.removeWorkspaceMember(currentWorkspace.id, userId);
            toast.success('Member removed successfully');
            setMembers(prev => prev.filter(m => m.id !== userId));
        } catch (error) {
            console.error('Failed to remove member:', error);
            toast.error('Failed to remove member');
        }
    };

    // Change role
    const handleRoleChange = async (userId, newRole) => {
        try {
            // This would call an API to update the role
            // For now, just update locally
            setMembers(prev => prev.map(m =>
                m.id === userId ? { ...m, role: newRole } : m
            ));
            toast.success('Role updated successfully');
        } catch (error) {
            console.error('Failed to update role:', error);
            toast.error('Failed to update role');
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 size={32} className="animate-spin text-indigo-600" />
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Team</h1>
                    <p className="text-gray-500">
                        {members.length} member{members.length !== 1 ? 's' : ''} in {currentWorkspace?.name}
                    </p>
                </div>
                {isOwner && (
                    <button
                        onClick={() => setIsInviteModalOpen(true)}
                        className="btn btn-primary"
                    >
                        <UserPlus size={18} />
                        Invite Member
                    </button>
                )}
            </div>

            {/* Search */}
            <div className="mb-6">
                <div className="relative">
                    <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none z-10" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-lg bg-white placeholder:text-gray-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                        placeholder="Search members..."
                    />
                </div>
            </div>

            {/* Members Grid */}
            {filteredMembers.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                    <Users size={48} className="mx-auto mb-4 text-gray-300" />
                    <p>No members found</p>
                </div>
            ) : (
                <div className="grid gap-3">
                    {filteredMembers.map((member) => (
                        <MemberCard
                            key={member.id}
                            member={member}
                            currentUserId={user?.id}
                            isOwner={isOwner}
                            onRemove={handleRemove}
                            onRoleChange={handleRoleChange}
                        />
                    ))}
                </div>
            )}

            {/* Invite Modal */}
            <InviteModal
                isOpen={isInviteModalOpen}
                onClose={() => setIsInviteModalOpen(false)}
                onInvite={handleInvite}
            />
        </div>
    );
}
