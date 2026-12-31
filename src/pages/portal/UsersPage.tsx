import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { GlassCard } from "@/components/ui/GlassCard";
import { Headline } from "@/components/ui/Headline";
import { Input } from "@/components/ui/input";
import { AthleticButton } from "@/components/ui/AthleticButton";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { 
  User, 
  Search, 
  Mail, 
  Calendar,
  ChevronRight,
  Loader2,
  Trash2
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import type { User as UserType, AppRole } from "@/types/portal";

// Role display labels mapping (database keys -> marketing names)
const ROLE_LABELS: Record<AppRole, string> = {
  free: "Free",
  user: "Athlete",
  member: "Trainer/Coach",
  coach: "One-on-One Coaching",
  admin: "Admin",
};

interface UserWithRole extends UserType {
  currentRole: AppRole;
}

export default function UsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<UserWithRole[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<UserWithRole[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [updatingRole, setUpdatingRole] = useState<string | null>(null);
  const [deletingUser, setDeletingUser] = useState<UserWithRole | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [lastSignIns, setLastSignIns] = useState<Record<string, string | null>>({});

  useEffect(() => {
    fetchUsers();
    fetchAuthData();
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredUsers(users);
    } else {
      const query = searchQuery.toLowerCase();
      setFilteredUsers(
        users.filter(
          (user) =>
            user.full_name.toLowerCase().includes(query) ||
            user.email.toLowerCase().includes(query) ||
            user.sport?.toLowerCase().includes(query)
        )
      );
    }
  }, [searchQuery, users]);

  const fetchUsers = async () => {
    try {
      // Fetch all profiles (admin can see all via RLS)
      const { data: profiles, error } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching users:", error);
        return;
      }

      // Fetch all roles
      const { data: roles, error: rolesError } = await supabase
        .from("user_roles")
        .select("user_id, role");

      if (rolesError) {
        console.error("Error fetching roles:", rolesError);
      }

      // Create a map of user_id -> role
      const roleMap = new Map(roles?.map(r => [r.user_id, r.role]) || []);

      // Map profiles with their roles
      const mappedUsers: UserWithRole[] = (profiles || []).map((profile) => ({
        id: profile.id,
        email: profile.email,
        full_name: profile.full_name,
        avatar_url: profile.avatar_url,
        sport: profile.sport,
        goals: profile.goals,
        bio: profile.bio,
        created_at: profile.created_at,
        updated_at: profile.updated_at,
        currentRole: (roleMap.get(profile.id) as AppRole) || 'user',
      }));

      setUsers(mappedUsers);
      setFilteredUsers(mappedUsers);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAuthData = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/get-users-auth-data`,
        {
          headers: { 
            Authorization: `Bearer ${session.access_token}`,
            "Content-Type": "application/json",
          },
        }
      );
      
      if (response.ok) {
        const data = await response.json();
        setLastSignIns(data.lastSignIns || {});
      }
    } catch (error) {
      console.error("Error fetching auth data:", error);
    }
  };

  const handleRoleChange = async (userId: string, newRole: AppRole) => {
    setUpdatingRole(userId);
    
    try {
      // Check if user already has a role entry
      const { data: existingRole } = await supabase
        .from("user_roles")
        .select("id")
        .eq("user_id", userId)
        .maybeSingle();

      if (existingRole) {
        // Update existing role with admin override flag
        const { error } = await supabase
          .from("user_roles")
          .update({ role: newRole, admin_override: true })
          .eq("user_id", userId);

        if (error) throw error;
      } else {
        // Insert new role with admin override flag
        const { error } = await supabase
          .from("user_roles")
          .insert({ user_id: userId, role: newRole, admin_override: true });

        if (error) throw error;
      }

      // Update local state
      const updateUser = (u: UserWithRole) => 
        u.id === userId ? { ...u, currentRole: newRole } : u;
      
      setUsers(prev => prev.map(updateUser));
      setFilteredUsers(prev => prev.map(updateUser));

      toast.success("Role updated successfully");
    } catch (error) {
      console.error("Error updating role:", error);
      toast.error("Failed to update role");
    } finally {
      setUpdatingRole(null);
    }
  };

  const handleDeleteUser = async () => {
    if (!deletingUser) return;
    
    setIsDeleting(true);
    
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/delete-user`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session?.access_token}`,
          },
          body: JSON.stringify({ userId: deletingUser.id }),
        }
      );

      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || "Failed to delete user");
      }

      // Remove user from local state
      setUsers(prev => prev.filter(u => u.id !== deletingUser.id));
      setFilteredUsers(prev => prev.filter(u => u.id !== deletingUser.id));
      
      toast.success(`${deletingUser.full_name} has been deleted`);
    } catch (error: any) {
      console.error("Delete error:", error);
      toast.error(error.message || "Failed to delete user");
    } finally {
      setIsDeleting(false);
      setDeletingUser(null);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getRoleBadgeColor = (role: AppRole) => {
    switch (role) {
      case 'admin':
        return 'bg-destructive/10 text-destructive border-destructive/20';
      case 'coach':
        return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'member':
        return 'bg-primary/10 text-primary border-primary/20';
      case 'user':
        return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'free':
      default:
        return 'bg-muted text-muted-foreground border-border';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <Headline as="h1" size="xl">
          Members
        </Headline>
        <p className="text-muted-foreground mt-1">
          Manage your training members
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <Input
          placeholder="Search by name, email, or sport..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <GlassCard padding="md" className="text-center">
          <p className="text-2xl font-bold text-primary">{users.length}</p>
          <p className="text-sm text-muted-foreground">Total Members</p>
        </GlassCard>
        <GlassCard padding="md" className="text-center">
          <p className="text-2xl font-bold text-primary">
            {users.filter((u) => {
              const weekAgo = new Date();
              weekAgo.setDate(weekAgo.getDate() - 7);
              return new Date(u.created_at) > weekAgo;
            }).length}
          </p>
          <p className="text-sm text-muted-foreground">New This Week</p>
        </GlassCard>
      </div>

      {/* Users List */}
      <div className="space-y-3">
        {filteredUsers.length === 0 ? (
          <GlassCard padding="lg" className="text-center">
            <User className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">
              {searchQuery ? "No members match your search" : "No members yet"}
            </p>
          </GlassCard>
        ) : (
          filteredUsers.map((member) => (
            <GlassCard 
              key={member.id}
              padding="md" 
              className="hover:border-primary/50 transition-colors"
            >
              <div className="flex items-center gap-4">
                {/* Avatar */}
                <Link to={`/portal/users/${member.id}`} className="flex-shrink-0">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    {member.avatar_url ? (
                      <img
                        src={member.avatar_url}
                        alt={member.full_name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <User className="w-6 h-6 text-primary" />
                    )}
                  </div>
                </Link>

                {/* Info */}
                <Link to={`/portal/users/${member.id}`} className="flex-1 min-w-0">
                  <p className="font-medium truncate hover:text-primary transition-colors">
                    {member.full_name}
                  </p>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1 truncate">
                      <Mail className="w-3 h-3" />
                      {member.email}
                    </span>
                    {member.sport && (
                      <span className="hidden md:inline">{member.sport}</span>
                    )}
                  </div>
                </Link>

                {/* Dates - hidden on mobile */}
                <div className="hidden lg:flex flex-col text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>Joined {formatDate(member.created_at)}</span>
                  </div>
                  <span className="text-xs ml-6">
                    Last active: {lastSignIns[member.id] 
                      ? formatDate(lastSignIns[member.id]!) 
                      : 'Never'}
                  </span>
                </div>

                {/* Role Dropdown */}
                <div className="flex items-center gap-2">
                  <Select
                    value={member.currentRole}
                    onValueChange={(value: AppRole) => handleRoleChange(member.id, value)}
                    disabled={updatingRole === member.id}
                  >
                    <SelectTrigger 
                      className={`w-[140px] ${getRoleBadgeColor(member.currentRole)}`}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <SelectValue>{ROLE_LABELS[member.currentRole]}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="free">{ROLE_LABELS.free}</SelectItem>
                      <SelectItem value="user">{ROLE_LABELS.user}</SelectItem>
                      <SelectItem value="member">{ROLE_LABELS.member}</SelectItem>
                      <SelectItem value="coach">{ROLE_LABELS.coach}</SelectItem>
                      <SelectItem value="admin">{ROLE_LABELS.admin}</SelectItem>
                    </SelectContent>
                  </Select>

                  {updatingRole === member.id && (
                    <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  )}
                </div>

                {/* Delete Button - don't show for current user */}
                {member.id !== currentUser?.id && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeletingUser(member);
                    }}
                    className="p-2 text-muted-foreground hover:text-destructive transition-colors"
                    title="Delete user"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}

                {/* Arrow */}
                <Link to={`/portal/users/${member.id}`}>
                  <ChevronRight className="w-5 h-5 text-muted-foreground hover:text-primary transition-colors" />
                </Link>
              </div>
            </GlassCard>
          ))
        )}
      </div>

      {/* Invite Button */}
      <div className="text-center pt-4">
        <AthleticButton variant="outline" disabled>
          <Mail className="w-4 h-4" />
          Invite Member (Coming Soon)
        </AthleticButton>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deletingUser} onOpenChange={(open) => !open && setDeletingUser(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Member</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{deletingUser?.full_name}</strong>? 
              This action cannot be undone. All their data, resources, and activity will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteUser}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
