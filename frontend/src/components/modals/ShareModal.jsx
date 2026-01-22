import { useState } from 'react';
import { toast } from 'react-toastify';
import { X, Copy, Check, Users, Mail, Link2 } from 'lucide-react';

export default function ShareModal({ isOpen, onClose, projectId, projectName }) {
    const [copied, setCopied] = useState(false);
    const [email, setEmail] = useState('');
    const [isSending, setIsSending] = useState(false);

    const shareUrl = `${window.location.origin}/projects/${projectId}`;

    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(shareUrl);
            setCopied(true);
            toast.success('Link copied to clipboard!');
            setTimeout(() => setCopied(false), 2000);
        } catch (error) {
            toast.error('Failed to copy link');
        }
    };

    const handleInviteByEmail = async (e) => {
        e.preventDefault();
        if (!email.trim()) return;

        setIsSending(true);
        try {
            // This would call an API to send invitation email
            // For now, just simulate it
            await new Promise(resolve => setTimeout(resolve, 1000));
            toast.success(`Invitation sent to ${email}`);
            setEmail('');
        } catch (error) {
            toast.error('Failed to send invitation');
        } finally {
            setIsSending(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl w-full max-w-md shadow-xl">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-200">
                    <div className="flex items-center gap-2">
                        <Users size={20} className="text-indigo-600" />
                        <h2 className="text-lg font-semibold text-gray-900">Share Project</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-1 text-gray-400 hover:text-gray-600 rounded"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-4 space-y-6">
                    {/* Project Name */}
                    <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-500">Sharing</p>
                        <p className="font-medium text-gray-900">{projectName || 'This Project'}</p>
                    </div>

                    {/* Copy Link Section */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            <Link2 size={14} className="inline mr-1" />
                            Share Link
                        </label>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={shareUrl}
                                readOnly
                                className="input flex-1 text-sm bg-gray-50"
                            />
                            <button
                                onClick={handleCopyLink}
                                className={`btn ${copied ? 'bg-green-600 text-white' : 'btn-secondary'}`}
                            >
                                {copied ? <Check size={16} /> : <Copy size={16} />}
                            </button>
                        </div>
                    </div>

                    {/* Invite by Email */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            <Mail size={14} className="inline mr-1" />
                            Invite by Email
                        </label>
                        <form onSubmit={handleInviteByEmail} className="flex gap-2">
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="input flex-1"
                                placeholder="colleague@email.com"
                            />
                            <button
                                type="submit"
                                disabled={isSending || !email.trim()}
                                className="btn btn-primary"
                            >
                                {isSending ? 'Sending...' : 'Invite'}
                            </button>
                        </form>
                    </div>

                    {/* Info */}
                    <div className="p-3 bg-indigo-50 rounded-lg text-sm text-indigo-700">
                        <p>Anyone with the link can view this project if they're a workspace member.</p>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-gray-200">
                    <button
                        onClick={onClose}
                        className="btn btn-secondary w-full"
                    >
                        Done
                    </button>
                </div>
            </div>
        </div>
    );
}
