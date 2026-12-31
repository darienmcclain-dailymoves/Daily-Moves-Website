import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useIsMobile } from "@/hooks/use-mobile";
import { Input } from "@/components/ui/input";
import { Send, User, Loader2, MessageCircle, SquarePen, Plus, Trash2, FileText, ArrowLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Message, User as UserType } from "@/types/portal";
import {
  Sheet,
  SheetContent,
} from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { GlassCard } from "@/components/ui/GlassCard";
import { Headline } from "@/components/ui/Headline";
import { MessageResourcePicker } from "@/components/portal/MessageResourcePicker";
import { cn } from "@/lib/utils";
import { useNotifications } from "@/hooks/useNotifications";

interface Conversation {
  partnerId: string;
  partnerName: string;
  lastMessage?: Message;
  unreadCount: number;
}

interface Resource {
  id: string;
  title: string;
  description: string | null;
  file_type: string;
  file_url: string;
}

export default function MessagesPage() {
  const navigate = useNavigate();
  const { user, role } = useAuth();
  const isMobile = useIsMobile();
  const { notifications, deleteNotification } = useNotifications();
  
  // Redirect users without message access (only free users)
  useEffect(() => {
    if (role === "free") {
      navigate("/portal", { replace: true });
    }
  }, [role, navigate]);
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [conversationPartner, setConversationPartner] = useState<UserType | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const messageInputRef = useRef<HTMLInputElement>(null);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [hasLoadedInitially, setHasLoadedInitially] = useState(false);

  // Compose new message state
  const [showCompose, setShowCompose] = useState(false);
  const [allMembers, setAllMembers] = useState<UserType[]>([]);
  const [memberSearch, setMemberSearch] = useState("");
  const [loadingMembers, setLoadingMembers] = useState(false);

  // Resource picker state
  const [showResourcePicker, setShowResourcePicker] = useState(false);
  const [attachedResource, setAttachedResource] = useState<Resource | null>(null);

  // Mobile chat view toggle (for admin)
  const [showChat, setShowChat] = useState(false);

  // Dismiss message notifications helper
  const dismissMessageNotifications = useCallback(() => {
    const messageNotifications = notifications.filter(
      (n) => n.type === "new_message" && !n.is_read
    );
    messageNotifications.forEach((notification) => {
      deleteNotification(notification.id);
    });
  }, [notifications, deleteNotification]);

  // Keyboard detection for mobile
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;

    const handleResize = () => {
      const keyboardVisible = viewport.height < window.innerHeight * 0.75;
      setKeyboardOpen(keyboardVisible);
    };

    viewport.addEventListener('resize', handleResize);
    return () => viewport.removeEventListener('resize', handleResize);
  }, []);

  const scrollToBottom = useCallback((instant = false) => {
    // Force layout recalculation before scrolling
    const container = messagesContainerRef.current;
    if (container) {
      // Force reflow to ensure layout is calculated
      void container.offsetHeight;
      
      if (instant) {
        container.scrollTop = container.scrollHeight;
      } else {
        container.scrollTo({
          top: container.scrollHeight,
          behavior: "smooth"
        });
      }
    }
    // Fallback: scrollIntoView
    messagesEndRef.current?.scrollIntoView({ behavior: instant ? "instant" : "smooth" });
  }, []);

  // Scroll to bottom when messages load - multiple attempts for mobile reliability
  useEffect(() => {
    if (messages.length > 0) {
      // Extended delays for mobile browsers that need more render time
      const scrollAttempts = [0, 50, 100, 200, 400, 600, 1000];
      const timeoutIds: ReturnType<typeof setTimeout>[] = [];
      
      scrollAttempts.forEach((delay, index) => {
        const timeoutId = setTimeout(() => {
          scrollToBottom(true); // Always instant for initial load
          if (index === scrollAttempts.length - 1 && !hasLoadedInitially) {
            setHasLoadedInitially(true);
          }
        }, delay);
        timeoutIds.push(timeoutId);
      });
      
      return () => timeoutIds.forEach(id => clearTimeout(id));
    }
  }, [messages.length, scrollToBottom]);

  // Reset and force scroll when conversation changes
  useEffect(() => {
    if (selectedConversation) {
      setHasLoadedInitially(false);
      // Immediate + delayed scroll attempts when switching conversations
      scrollToBottom(true);
      const timeoutId = setTimeout(() => {
        scrollToBottom(true);
      }, 300);
      return () => clearTimeout(timeoutId);
    }
  }, [selectedConversation, scrollToBottom]);

  // MutationObserver to detect when messages are rendered in DOM
  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container || messages.length === 0) return;

    const observer = new MutationObserver(() => {
      scrollToBottom(true);
    });

    observer.observe(container, { childList: true, subtree: true });
    
    // Initial scroll
    scrollToBottom(true);

    // Cleanup after DOM stabilizes
    const timeoutId = setTimeout(() => {
      observer.disconnect();
    }, 2000);

    return () => {
      observer.disconnect();
      clearTimeout(timeoutId);
    };
  }, [selectedConversation, scrollToBottom]);

  // For members: find the admin/coach to chat with
  // For admins: show list of members with conversations
  const loadConversationData = useCallback(async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      if (role !== "admin") {
        // Members: Find the admin to chat with using secure RPC function
        const { data: adminUserId, error } = await supabase.rpc("get_admin_user_id");

        if (adminUserId && !error) {
          // Use secure RPC function to get admin profile (bypasses RLS)
          const { data: profileData } = await supabase.rpc("get_public_profile", { profile_id: adminUserId });

          if (profileData && profileData.length > 0) {
            const adminProfile = profileData[0];
            setConversationPartner({
              id: adminProfile.id,
              email: adminProfile.email || "",
              full_name: adminProfile.full_name || "Coach",
              avatar_url: adminProfile.avatar_url,
              created_at: "",
              updated_at: "",
            } as UserType);
            setSelectedConversation(adminProfile.id);
          }
        }
      } else {
        // Admins: Load all members they have conversations with
        const { data: allMessages } = await supabase
          .from("messages")
          .select("*")
          .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
          .order("created_at", { ascending: false });

        if (allMessages) {
          // Get unique partner IDs
          const partnerIds = new Set<string>();
          allMessages.forEach(msg => {
            const partnerId = msg.sender_id === user.id ? msg.receiver_id : msg.sender_id;
            partnerIds.add(partnerId);
          });

          // Fetch partner profiles
          const { data: partners } = await supabase
            .from("profiles")
            .select("*")
            .in("id", Array.from(partnerIds));

          if (partners) {
            const convos: Conversation[] = partners.map(partner => {
              const partnerMessages = allMessages.filter(
                msg => msg.sender_id === partner.id || msg.receiver_id === partner.id
              );
              const lastMsg = partnerMessages[0];
              const unread = partnerMessages.filter(
                msg => msg.sender_id === partner.id && !msg.is_read
              ).length;

              return {
                partnerId: partner.id,
                partnerName: partner.full_name,
                lastMessage: lastMsg as Message,
                unreadCount: unread,
              };
            });
            
            setConversations(convos.sort((a, b) => {
              if (!a.lastMessage) return 1;
              if (!b.lastMessage) return -1;
              return new Date(b.lastMessage.created_at).getTime() - 
                     new Date(a.lastMessage.created_at).getTime();
            }));

            // Auto-select first conversation if none selected
            if (!selectedConversation && convos.length > 0) {
              setSelectedConversation(convos[0].partnerId);
              const partner = partners.find(p => p.id === convos[0].partnerId);
              if (partner) setConversationPartner(partner as UserType);
            }
          }
        }
      }
    } catch (error) {
      console.error("Error loading conversation data:", error);
    } finally {
      setLoading(false);
    }
  }, [user, role, selectedConversation]);

  useEffect(() => {
    loadConversationData();
  }, [loadConversationData]);

  // Load messages for selected conversation
  const loadMessages = useCallback(async () => {
    if (!user || !selectedConversation) return;

    const { data } = await supabase
      .from("messages")
      .select("*")
      .or(
        `and(sender_id.eq.${user.id},receiver_id.eq.${selectedConversation}),and(sender_id.eq.${selectedConversation},receiver_id.eq.${user.id})`
      )
      .order("created_at", { ascending: true });

    if (data) {
      setMessages(data as Message[]);
      
      // Mark unread messages as read
      const unreadIds = data
        .filter(msg => msg.receiver_id === user.id && !msg.is_read)
        .map(msg => msg.id);
      
      if (unreadIds.length > 0) {
        await supabase
          .from("messages")
          .update({ is_read: true })
          .in("id", unreadIds);
        
        // Dismiss message notifications
        dismissMessageNotifications();
      }
    }
  }, [user, selectedConversation]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  // Real-time subscription
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel("messages-realtime")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
        },
        (payload) => {
          const newMsg = payload.new as Message;
          // Check if this message is part of current conversation
          if (
            (newMsg.sender_id === user.id && newMsg.receiver_id === selectedConversation) ||
            (newMsg.sender_id === selectedConversation && newMsg.receiver_id === user.id)
          ) {
            setMessages((prev) => [...prev, newMsg]);
            
            // Mark as read if we're the receiver
            if (newMsg.receiver_id === user.id) {
              supabase
                .from("messages")
                .update({ is_read: true })
                .eq("id", newMsg.id);
              
              // Dismiss message notifications
              dismissMessageNotifications();
            }
          }
          
          // Update conversations list for admin
          if (role === "admin") {
            loadConversationData();
          }
        }
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "messages",
        },
        (payload) => {
          const deletedMsg = payload.old as Message;
          setMessages((prev) => prev.filter(m => m.id !== deletedMsg.id));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, selectedConversation, role, loadConversationData]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user || !selectedConversation) return;

    // Members can only respond if there are existing messages
    if ((role === "member" || role === "user") && messages.length === 0) {
      return; // Can't initiate - wait for coach
    }

    setSending(true);
    try {
      const insertData: {
        sender_id: string;
        receiver_id: string;
        content: string;
        resource_id?: string;
      } = {
        sender_id: user.id,
        receiver_id: selectedConversation,
        content: newMessage.trim(),
      };

      if (attachedResource) {
        insertData.resource_id = attachedResource.id;
      }

      const { error } = await supabase.from("messages").insert(insertData);

      if (error) throw error;
      setNewMessage("");
      setAttachedResource(null);
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setSending(false);
    }
  };

  const deleteMessage = async (messageId: string) => {
    if (role !== "admin") return;

    try {
      const { error } = await supabase
        .from("messages")
        .delete()
        .eq("id", messageId);

      if (error) throw error;
    } catch (error) {
      console.error("Error deleting message:", error);
    }
  };

  const selectConversation = async (partnerId: string) => {
    setSelectedConversation(partnerId);
    const partner = conversations.find(c => c.partnerId === partnerId);
    if (partner) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", partnerId)
        .single();
      if (profile) setConversationPartner(profile as UserType);
    }
    // On mobile, switch to chat view
    if (isMobile) {
      setShowChat(true);
    }
  };

  // Fetch all members for compose (admins only)
  const fetchMembersForCompose = useCallback(async () => {
    if (!user || role !== "admin") return;
    
    setLoadingMembers(true);
    try {
      // Get all member user IDs
      const { data: memberRoles } = await supabase
        .from("user_roles")
        .select("user_id")
        .eq("role", "member");

      if (memberRoles && memberRoles.length > 0) {
        const memberIds = memberRoles.map(r => r.user_id);
        const { data: profiles } = await supabase
          .from("profiles")
          .select("*")
          .in("id", memberIds);

        if (profiles) {
          setAllMembers(profiles as UserType[]);
        }
      }
    } catch (error) {
      console.error("Error fetching members:", error);
    } finally {
      setLoadingMembers(false);
    }
  }, [user, role]);

  // Open compose sheet and load members
  const openCompose = () => {
    setShowCompose(true);
    setMemberSearch("");
    fetchMembersForCompose();
  };

  // Select a member from compose sheet to start/open conversation
  const selectMemberForNewMessage = async (member: UserType) => {
    setShowCompose(false);
    setMemberSearch("");
    
    // Check if conversation already exists
    const existingConvo = conversations.find(c => c.partnerId === member.id);
    
    if (existingConvo) {
      // Switch to existing conversation
      setSelectedConversation(member.id);
      setConversationPartner(member);
      if (isMobile) setShowChat(true);
    } else {
      // Add new conversation to list (empty until message is sent)
      const newConvo: Conversation = {
        partnerId: member.id,
        partnerName: member.full_name,
        lastMessage: undefined,
        unreadCount: 0,
      };
      setConversations(prev => [newConvo, ...prev]);
      setSelectedConversation(member.id);
      setConversationPartner(member);
      setMessages([]);
    }
    
    // Focus the message input after a short delay
    setTimeout(() => {
      messageInputRef.current?.focus();
    }, 100);
  };

  // Filter members based on search
  const filteredMembers = allMembers.filter(member => 
    member.full_name.toLowerCase().includes(memberSearch.toLowerCase()) ||
    member.email.toLowerCase().includes(memberSearch.toLowerCase())
  );

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map(n => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return "Today";
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    }
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  // Group messages by date
  const groupedMessages: { [key: string]: Message[] } = {};
  messages.forEach((msg) => {
    const dateKey = new Date(msg.created_at).toDateString();
    if (!groupedMessages[dateKey]) {
      groupedMessages[dateKey] = [];
    }
    groupedMessages[dateKey].push(msg);
  });

  // Check if member can send (must have existing messages from coach)
  const memberCanSend = role === "admin" || messages.length > 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-8rem)]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Shared conversation list component
  const renderConversationList = () => (
    <>
      <div className="p-4 border-b border-border flex items-center justify-between">
        <Headline as="h2" size="sm">Conversations</Headline>
        <button 
          onClick={openCompose}
          className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors"
          title="New message"
        >
          <SquarePen className="w-4 h-4 text-primary" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto">
        {conversations.length === 0 ? (
          <div className="p-4 text-center text-muted-foreground">
            <MessageCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No conversations yet</p>
            <button 
              onClick={openCompose}
              className="mt-2 text-primary text-sm hover:underline"
            >
              Start a new conversation
            </button>
          </div>
        ) : (
          conversations.map((convo) => (
            <button
              key={convo.partnerId}
              onClick={() => selectConversation(convo.partnerId)}
              className={cn(
                "w-full p-4 flex items-center gap-3 hover:bg-muted/50 transition-colors border-b border-border",
                selectedConversation === convo.partnerId && "bg-muted"
              )}
            >
              <Avatar className="w-10 h-10 flex-shrink-0">
                <AvatarFallback className="bg-primary/10 text-primary text-sm font-medium">
                  {getInitials(convo.partnerName)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0 text-left">
                <p className={cn("font-medium truncate", convo.unreadCount > 0 && "text-foreground")}>
                  {convo.partnerName}
                </p>
                {convo.lastMessage && (
                  <p className={cn("text-sm truncate", convo.unreadCount > 0 ? "text-foreground font-medium" : "text-muted-foreground")}>
                    {convo.lastMessage.content}
                  </p>
                )}
              </div>
              {convo.unreadCount > 0 && (
                <div className="w-3 h-3 rounded-full bg-primary flex-shrink-0" />
              )}
            </button>
          ))
        )}
      </div>
    </>
  );

  // Shared chat area component
  const renderChatArea = (showBackButton = false) => (
    <div className="flex-1 flex flex-col">
      {selectedConversation && conversationPartner ? (
        <>
          <div className="flex items-center gap-4 p-4 border-b border-border bg-background/80 backdrop-blur-sm md:border-0 md:bg-transparent md:backdrop-blur-none md:p-0 md:mb-4">
            {showBackButton && (
              <button
                onClick={() => setShowChat(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-muted transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="w-5 h-5 md:w-6 md:h-6 text-primary" />
            </div>
            <div>
              <h1 className="font-semibold text-foreground md:text-lg">
                {conversationPartner.full_name}
              </h1>
              <p className="text-xs text-muted-foreground">Member</p>
            </div>
          </div>

          <GlassCard padding="none" className="flex-1 flex flex-col overflow-hidden md:mt-0">
            <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-4 space-y-6">
              {Object.entries(groupedMessages).map(([dateKey, dateMessages]) => (
                <div key={dateKey}>
                  <div className="flex items-center justify-center mb-4">
                    <span className="text-xs text-muted-foreground bg-muted px-3 py-1 rounded-full">
                      {formatDate(dateMessages[0].created_at)}
                    </span>
                  </div>
                  <div className="space-y-3">
                    {dateMessages.map((message) => {
                      const isFromMe = message.sender_id === user?.id;
                      return (
                        <div
                          key={message.id}
                          className={`flex group ${isFromMe ? "justify-end" : "justify-start"}`}
                        >
                          {isFromMe && (
                            <button
                              onClick={() => deleteMessage(message.id)}
                              className="opacity-0 group-hover:opacity-100 mr-2 text-muted-foreground hover:text-destructive transition-all self-center"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                          <div
                            className={cn(
                              "max-w-[80%] rounded-2xl px-4 py-2",
                              isFromMe
                                ? "bg-[#007AFF] text-white rounded-br-md"
                                : "bg-[#3A3A3C] text-white rounded-bl-md"
                            )}
                          >
                            <p className="text-sm">{message.content}</p>
                            <p className={cn("text-[10px] mt-1", isFromMe ? "text-white/70" : "text-muted-foreground")}>
                              {formatTime(message.created_at)}
                            </p>
                          </div>
                          {!isFromMe && (
                            <button
                              onClick={() => deleteMessage(message.id)}
                              className="opacity-0 group-hover:opacity-100 ml-2 text-muted-foreground hover:text-destructive transition-all self-center"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {attachedResource && (
              <div className="px-4 pt-2">
                <div className="flex items-center gap-2 bg-muted rounded-lg p-2">
                  <FileText size={16} className="text-primary" />
                  <span className="text-sm truncate flex-1">{attachedResource.title}</span>
                  <button onClick={() => setAttachedResource(null)} className="text-muted-foreground hover:text-destructive">×</button>
                </div>
              </div>
            )}

            <form onSubmit={handleSendMessage} className={cn(
              "p-4 border-t border-border",
              isMobile && "fixed left-0 right-0 bottom-16 z-40 bg-background/95 backdrop-blur-md"
            )}>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowResourcePicker(true)}
                  className="w-10 h-10 rounded-full bg-muted flex items-center justify-center hover:bg-muted/80 transition-colors flex-shrink-0"
                >
                  <Plus className="w-5 h-5 text-muted-foreground" />
                </button>
                <Input
                  ref={messageInputRef}
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 rounded-full px-4 h-10"
                  disabled={sending}
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim() || sending}
                  className="w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100"
                >
                  {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                </button>
              </div>
            </form>
          </GlassCard>
        </>
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center text-muted-foreground">
            <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>Select a conversation to start messaging</p>
            <button onClick={openCompose} className="mt-3 text-primary hover:underline">
              Or compose a new message
            </button>
          </div>
        </div>
      )}
    </div>
  );

  // Admin view with conversation list
  if (role === "admin") {
    return (
      <div className="h-[calc(100vh-8rem)] md:h-[calc(100vh-6rem)] flex flex-col md:flex-row md:gap-4">
        {/* Compose New Message Sheet */}
        <Sheet open={showCompose} onOpenChange={setShowCompose}>
          <SheetContent side="right" className="w-full sm:max-w-md p-0 flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <button onClick={() => setShowCompose(false)} className="text-primary font-medium text-sm hover:opacity-80 transition-opacity">Cancel</button>
              <span className="font-semibold text-foreground">New Message</span>
              <div className="w-12" />
            </div>
            <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
              <span className="text-muted-foreground text-sm">To:</span>
              <Input 
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                placeholder="Search members..."
                className="border-0 focus-visible:ring-0 p-0 h-auto text-sm bg-transparent"
                autoFocus
              />
            </div>
            <div className="flex-1 overflow-y-auto">
              {loadingMembers ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                </div>
              ) : filteredMembers.length === 0 ? (
                <div className="p-4 text-center text-muted-foreground">
                  <User className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">{memberSearch ? "No members found" : "No members available"}</p>
                </div>
              ) : (
                filteredMembers.map(member => (
                  <button 
                    key={member.id}
                    onClick={() => selectMemberForNewMessage(member)}
                    className="w-full p-4 flex items-center gap-3 hover:bg-muted/50 transition-colors border-b border-border"
                  >
                    <Avatar className="w-10 h-10">
                      <AvatarFallback className="bg-primary/10 text-primary text-sm font-medium">
                        {getInitials(member.full_name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="text-left min-w-0 flex-1">
                      <p className="font-medium text-foreground truncate">{member.full_name}</p>
                      <p className="text-sm text-muted-foreground truncate">{member.email}</p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </SheetContent>
        </Sheet>

        <MessageResourcePicker 
          open={showResourcePicker}
          onOpenChange={setShowResourcePicker}
          onSelectResource={(resource) => setAttachedResource(resource)}
        />

        {/* Mobile: toggle between list and chat. Desktop: side-by-side */}
        {isMobile ? (
          showChat ? (
            renderChatArea(true)
          ) : (
            <div className="flex-1 flex flex-col overflow-hidden bg-card rounded-lg border border-border">
              {renderConversationList()}
            </div>
          )
        ) : (
          <>
            <GlassCard padding="none" className="w-80 flex-shrink-0 overflow-hidden flex flex-col">
              {renderConversationList()}
            </GlassCard>
            {renderChatArea(false)}
          </>
        )}
      </div>
    );
  }

  // Member view - FULL SCREEN chat with coach
  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
      {/* Resource Picker */}
      <MessageResourcePicker 
        open={showResourcePicker}
        onOpenChange={setShowResourcePicker}
        onSelectResource={(resource) => setAttachedResource(resource)}
      />

      {/* Header Bar */}
      <div className="flex items-center gap-4 p-4 border-b border-border bg-background/80 backdrop-blur-sm">
        <button
          onClick={() => navigate("/portal")}
          className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-muted transition-colors md:hidden"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <Avatar className="w-10 h-10">
          <AvatarFallback className="bg-primary/10 text-primary text-lg font-medium">
            {getInitials(conversationPartner?.full_name || "Coach")}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <h1 className="font-semibold text-foreground">
            {conversationPartner?.full_name || "Your Coach"}
          </h1>
          <p className="text-xs text-muted-foreground">Your Coach</p>
        </div>
      </div>

      {/* Messages Area - Full Width */}
      <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-4 space-y-6 pb-24 md:pb-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center max-w-xs">
              <Avatar className="w-16 h-16 mx-auto mb-4">
                <AvatarFallback className="bg-primary/10 text-primary text-2xl font-medium">
                  {getInitials(conversationPartner?.full_name || "Coach")}
                </AvatarFallback>
              </Avatar>
              <p className="text-muted-foreground mb-1 font-medium">
                Waiting for your coach...
              </p>
              <p className="text-muted-foreground text-sm">
                {conversationPartner?.full_name || "Your coach"} will start the conversation when ready.
              </p>
            </div>
          </div>
        ) : (
          Object.entries(groupedMessages).map(([dateKey, dateMessages]) => (
            <div key={dateKey}>
              <div className="flex items-center justify-center mb-4">
                <span className="text-xs text-muted-foreground bg-muted px-3 py-1 rounded-full">
                  {formatDate(dateMessages[0].created_at)}
                </span>
              </div>
              <div className="space-y-3">
                {dateMessages.map((message) => {
                  const isFromMe = message.sender_id === user?.id;
                  return (
                    <div
                      key={message.id}
                      className={`flex ${isFromMe ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={cn(
                          "max-w-[80%] rounded-2xl px-4 py-2",
                          isFromMe
                            ? "bg-[#007AFF] text-white rounded-br-md"
                            : "bg-[#3A3A3C] text-white rounded-bl-md"
                        )}
                      >
                        <p className="text-sm">{message.content}</p>
                        <p
                          className={cn(
                            "text-[10px] mt-1",
                            isFromMe ? "text-white/70" : "text-muted-foreground"
                          )}
                        >
                          {formatTime(message.created_at)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Attached Resource Preview */}
      {attachedResource && (
        <div className="px-4 pt-2 border-t border-border">
          <div className="flex items-center gap-2 bg-muted rounded-lg p-2">
            <FileText size={16} className="text-primary" />
            <span className="text-sm truncate flex-1">{attachedResource.title}</span>
            <button
              onClick={() => setAttachedResource(null)}
              className="text-muted-foreground hover:text-destructive"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Message Input - iPhone-style pill input */}
      <form 
        onSubmit={handleSendMessage} 
        className={cn(
          "p-4 border-t border-border bg-background/95 backdrop-blur-md",
          "fixed left-0 right-0 z-40",
          keyboardOpen ? "bottom-0" : "bottom-16",
          "md:static md:bottom-auto"
        )}
      >
        {!memberCanSend ? (
          <p className="text-center text-sm text-muted-foreground">
            Waiting for your coach to start the conversation...
          </p>
        ) : (
          <div className="flex gap-2 items-center">
            <button
              type="button"
              onClick={() => setShowResourcePicker(true)}
              className="w-10 h-10 rounded-full bg-muted flex items-center justify-center hover:bg-muted/80 transition-colors flex-shrink-0"
            >
              <Plus className="w-5 h-5 text-muted-foreground" />
            </button>
            <Input
              ref={messageInputRef}
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Message..."
              className="flex-1 rounded-full px-4 h-10"
              disabled={sending}
            />
            <button
              type="submit"
              disabled={!newMessage.trim() || sending}
              className="w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100 flex-shrink-0"
            >
              {sending ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
