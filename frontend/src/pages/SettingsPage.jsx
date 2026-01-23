import { useState, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/AuthContext';
import { useWorkspace } from '../contexts/WorkspaceContext';
import * as workspacesApi from '../api/workspaces';
import api from '../api/client';
import {
    User,
    Building2,
    Bell,
    Shield,
    Palette,
    Loader2,
    Save,
    CheckCircle2,
    Mail,
    Key,
    Camera,
    Upload,
} from 'lucide-react';

// Tab component
function Tab({ active, icon: Icon, label, onClick }) {
    return (
        <button
            onClick={onClick}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${active
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
        >
            <Icon size={18} />
            {label}
        </button>
    );
}

// Profile Settings
function ProfileSettings({ user, onUpdate }) {
    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
    });
    const [isSaving, setIsSaving] = useState(false);
    const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
    const [avatarPreview, setAvatarPreview] = useState(null);
    const fileInputRef = useRef(null);

    // Set avatar preview from user data
    useEffect(() => {
        if (user?.avatar_path) {
            // Construct full URL for avatar
            const baseUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000';
            setAvatarPreview(`${baseUrl}/storage/${user.avatar_path}`);
        }
    }, [user?.avatar_path]);

    const handleAvatarClick = () => {
        fileInputRef.current?.click();
    };

    const handleAvatarChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith('image/')) {
            toast.error('Please select an image file');
            return;
        }

        // Validate file size (max 2MB)
        if (file.size > 2 * 1024 * 1024) {
            toast.error('Image size must be less than 2MB');
            return;
        }

        // Show preview immediately
        const reader = new FileReader();
        reader.onloadend = () => {
            setAvatarPreview(reader.result);
        };
        reader.readAsDataURL(file);

        // Upload to server
        setIsUploadingAvatar(true);
        try {
            const formData = new FormData();
            formData.append('avatar', file);

            await api.post('/user/avatar', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            toast.success('Profile photo updated!');
            if (onUpdate) onUpdate();
        } catch (error) {
            console.error('Failed to upload avatar:', error);
            toast.error('Failed to upload profile photo');
            // Reset preview on error
            if (user?.avatar_path) {
                const baseUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000';
                setAvatarPreview(`${baseUrl}/storage/${user.avatar_path}`);
            } else {
                setAvatarPreview(null);
            }
        } finally {
            setIsUploadingAvatar(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            await api.put('/user', formData);
            toast.success('Profile updated successfully!');
            if (onUpdate) onUpdate();
        } catch (error) {
            console.error('Failed to update profile:', error);
            toast.error('Failed to update profile');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Profile Settings</h3>
                <p className="text-sm text-gray-500">Update your personal information</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Avatar Upload */}
                <div className="flex items-center gap-4">
                    <div className="relative group">
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleAvatarChange}
                            accept="image/*"
                            className="hidden"
                        />
                        <button
                            type="button"
                            onClick={handleAvatarClick}
                            disabled={isUploadingAvatar}
                            className="w-20 h-20 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-2xl overflow-hidden relative focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                        >
                            {avatarPreview ? (
                                <img
                                    src={avatarPreview}
                                    alt="Profile"
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                formData.name?.charAt(0)?.toUpperCase() || 'U'
                            )}

                            {/* Hover overlay */}
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                {isUploadingAvatar ? (
                                    <Loader2 size={24} className="text-white animate-spin" />
                                ) : (
                                    <Camera size={24} className="text-white" />
                                )}
                            </div>
                        </button>
                    </div>
                    <div>
                        <p className="font-medium text-gray-900">{formData.name}</p>
                        <p className="text-sm text-gray-500">{formData.email}</p>
                        <button
                            type="button"
                            onClick={handleAvatarClick}
                            disabled={isUploadingAvatar}
                            className="mt-1 text-xs text-indigo-600 hover:text-indigo-700"
                        >
                            {isUploadingAvatar ? 'Uploading...' : 'Change photo'}
                        </button>
                    </div>
                </div>

                {/* Name */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Full Name
                    </label>
                    <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                        className="input w-full"
                        placeholder="Your name"
                    />
                </div>

                {/* Email */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email Address
                    </label>
                    <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                        className="input w-full"
                        placeholder="your@email.com"
                    />
                </div>

                <button type="submit" disabled={isSaving} className="btn btn-primary">
                    {isSaving ? (
                        <><Loader2 size={16} className="animate-spin" /> Saving...</>
                    ) : (
                        <><Save size={16} /> Save Changes</>
                    )}
                </button>
            </form>
        </div>
    );
}

// Workspace Settings
function WorkspaceSettings({ workspace, onUpdate }) {
    const [formData, setFormData] = useState({
        name: workspace?.name || '',
        description: workspace?.description || '',
    });
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (workspace) {
            setFormData({
                name: workspace.name || '',
                description: workspace.description || '',
            });
        }
    }, [workspace]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!workspace) return;

        setIsSaving(true);
        try {
            await workspacesApi.updateWorkspace(workspace.id, formData);
            toast.success('Workspace updated successfully!');
            if (onUpdate) onUpdate();
        } catch (error) {
            console.error('Failed to update workspace:', error);
            toast.error('Failed to update workspace');
        } finally {
            setIsSaving(false);
        }
    };

    if (!workspace) {
        return <p className="text-gray-500">No workspace selected</p>;
    }

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Workspace Settings</h3>
                <p className="text-sm text-gray-500">Manage your workspace settings</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Workspace Icon */}
                <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold text-xl">
                        {formData.name?.charAt(0)?.toUpperCase() || 'W'}
                    </div>
                    <div>
                        <p className="font-medium text-gray-900">{formData.name}</p>
                        <p className="text-sm text-gray-500">{workspace.members_count || 1} members</p>
                    </div>
                </div>

                {/* Name */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Workspace Name
                    </label>
                    <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                        className="input w-full"
                        placeholder="Workspace name"
                    />
                </div>

                {/* Description */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Description
                    </label>
                    <textarea
                        value={formData.description}
                        onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                        className="input w-full resize-none"
                        rows={3}
                        placeholder="Describe your workspace..."
                    />
                </div>

                <button type="submit" disabled={isSaving} className="btn btn-primary">
                    {isSaving ? (
                        <><Loader2 size={16} className="animate-spin" /> Saving...</>
                    ) : (
                        <><Save size={16} /> Save Changes</>
                    )}
                </button>
            </form>
        </div>
    );
}

// Notification Settings
function NotificationSettings() {
    const [settings, setSettings] = useState({
        emailTaskAssigned: true,
        emailTaskDue: true,
        emailComments: false,
        emailWeeklyDigest: true,
    });

    const toggleSetting = (key) => {
        setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
        toast.success('Notification preference updated!');
    };

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Notification Settings</h3>
                <p className="text-sm text-gray-500">Manage how you receive notifications</p>
            </div>

            <div className="space-y-4">
                {[
                    { key: 'emailTaskAssigned', label: 'Task assigned to me', desc: 'Get notified when a task is assigned to you' },
                    { key: 'emailTaskDue', label: 'Task due soon', desc: 'Get notified when a task is due within 24 hours' },
                    { key: 'emailComments', label: 'Comments on my tasks', desc: 'Get notified when someone comments on your tasks' },
                    { key: 'emailWeeklyDigest', label: 'Weekly digest', desc: 'Receive a weekly summary of your tasks' },
                ].map((item) => (
                    <div key={item.key} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                        <div>
                            <p className="font-medium text-gray-900">{item.label}</p>
                            <p className="text-sm text-gray-500">{item.desc}</p>
                        </div>
                        <button
                            onClick={() => toggleSetting(item.key)}
                            className={`relative w-12 h-6 rounded-full transition-colors ${settings[item.key] ? 'bg-indigo-600' : 'bg-gray-300'
                                }`}
                        >
                            <span
                                className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${settings[item.key] ? 'left-7' : 'left-1'
                                    }`}
                            />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}

// Security Settings
function SecuritySettings() {
    const [formData, setFormData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [isSaving, setIsSaving] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (formData.newPassword !== formData.confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        if (formData.newPassword.length < 8) {
            toast.error('Password must be at least 8 characters');
            return;
        }

        setIsSaving(true);
        try {
            await api.put('/user/password', {
                current_password: formData.currentPassword,
                password: formData.newPassword,
                password_confirmation: formData.confirmPassword,
            });
            toast.success('Password updated successfully!');
            setFormData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (error) {
            console.error('Failed to update password:', error);
            toast.error(error.response?.data?.message || 'Failed to update password');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Security Settings</h3>
                <p className="text-sm text-gray-500">Update your password</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Current Password
                    </label>
                    <input
                        type="password"
                        value={formData.currentPassword}
                        onChange={(e) => setFormData((prev) => ({ ...prev, currentPassword: e.target.value }))}
                        className="input w-full"
                        placeholder="••••••••"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        New Password
                    </label>
                    <input
                        type="password"
                        value={formData.newPassword}
                        onChange={(e) => setFormData((prev) => ({ ...prev, newPassword: e.target.value }))}
                        className="input w-full"
                        placeholder="••••••••"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Confirm New Password
                    </label>
                    <input
                        type="password"
                        value={formData.confirmPassword}
                        onChange={(e) => setFormData((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                        className="input w-full"
                        placeholder="••••••••"
                    />
                </div>

                <button type="submit" disabled={isSaving} className="btn btn-primary">
                    {isSaving ? (
                        <><Loader2 size={16} className="animate-spin" /> Updating...</>
                    ) : (
                        <><Key size={16} /> Update Password</>
                    )}
                </button>
            </form>
        </div>
    );
}

export default function SettingsPage() {
    const { user, refreshUser } = useAuth();
    const { currentWorkspace, fetchWorkspaces } = useWorkspace();
    const [activeTab, setActiveTab] = useState('profile');

    const tabs = [
        { id: 'profile', label: 'Profile', icon: User },
        { id: 'workspace', label: 'Workspace', icon: Building2 },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'security', label: 'Security', icon: Shield },
    ];

    return (
        <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
                <p className="text-gray-500">Manage your account and preferences</p>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 mb-6">
                <style>{`
                    .no-scrollbar::-webkit-scrollbar {
                        display: none;
                    }
                    .no-scrollbar {
                        -ms-overflow-style: none;
                        scrollbar-width: none;
                    }
                `}</style>
                <div className="flex gap-4 overflow-x-auto -mb-px no-scrollbar">
                    {tabs.map((tab) => (
                        <Tab
                            key={tab.id}
                            active={activeTab === tab.id}
                            icon={tab.icon}
                            label={tab.label}
                            onClick={() => setActiveTab(tab.id)}
                        />
                    ))}
                </div>
            </div>

            {/* Content */}
            <div className="card p-6">
                {activeTab === 'profile' && (
                    <ProfileSettings user={user} onUpdate={refreshUser} />
                )}
                {activeTab === 'workspace' && (
                    <WorkspaceSettings workspace={currentWorkspace} onUpdate={fetchWorkspaces} />
                )}
                {activeTab === 'notifications' && (
                    <NotificationSettings />
                )}
                {activeTab === 'security' && (
                    <SecuritySettings />
                )}
            </div>
        </div>
    );
}
