import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "sonner";
import { MessageCircle, Send } from "lucide-react";

interface Message {
  id: string;
  sender_id: string;
  recipient_id: string;
  subject: string | null;
  message: string;
  listing_id: string | null;
  created_at: string;
  is_read: boolean;
  sender_profile?: {
    full_name: string | null;
  };
  listing?: {
    title: string;
  };
}

interface Conversation {
  other_user_id: string;
  other_user_name: string;
  last_message: string;
  last_message_time: string;
  unread_count: number;
  listing_id?: string;
  listing_title?: string;
}

export default function Messages() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    fetchConversations();
  }, [user, navigate]);

  const fetchConversations = async () => {
    if (!user) return;

    const { data: messagesData, error } = await supabase
      .from("messages")
      .select(`
        id,
        sender_id,
        recipient_id,
        subject,
        message,
        created_at,
        is_read,
        listing_id
      `)
      .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching messages:", error);
      toast.error("Failed to load messages");
      setLoading(false);
      return;
    }

    // Group by conversation partner
    const conversationMap = new Map<string, Conversation>();

    for (const msg of messagesData || []) {
      const otherUserId = msg.sender_id === user.id ? msg.recipient_id : msg.sender_id;
      
      if (!conversationMap.has(otherUserId)) {
        // Fetch other user's profile
        const { data: profileData } = await supabase
          .from("profiles")
          .select("full_name")
          .eq("id", otherUserId)
          .single();

        // Fetch listing info if exists
        let listingTitle;
        if (msg.listing_id) {
          const { data: listingData } = await supabase
            .from("listings")
            .select("title")
            .eq("id", msg.listing_id)
            .single();
          listingTitle = listingData?.title;
        }

        conversationMap.set(otherUserId, {
          other_user_id: otherUserId,
          other_user_name: profileData?.full_name || "Unknown User",
          last_message: msg.message,
          last_message_time: msg.created_at,
          unread_count: msg.recipient_id === user.id && !msg.is_read ? 1 : 0,
          listing_id: msg.listing_id || undefined,
          listing_title: listingTitle,
        });
      } else {
        // Update unread count
        const conv = conversationMap.get(otherUserId)!;
        if (msg.recipient_id === user.id && !msg.is_read) {
          conv.unread_count++;
        }
      }
    }

    setConversations(Array.from(conversationMap.values()));
    setLoading(false);
  };

  const fetchMessages = async (otherUserId: string) => {
    if (!user) return;

    const { data, error } = await supabase
      .from("messages")
      .select(`
        id,
        sender_id,
        recipient_id,
        subject,
        message,
        created_at,
        is_read,
        listing_id
      `)
      .or(`and(sender_id.eq.${user.id},recipient_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},recipient_id.eq.${user.id})`)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Error fetching conversation:", error);
      toast.error("Failed to load conversation");
      return;
    }

    setMessages(data || []);
    setSelectedConversation(otherUserId);

    // Mark messages as read
    const unreadIds = data?.filter(m => m.recipient_id === user.id && !m.is_read).map(m => m.id);
    if (unreadIds && unreadIds.length > 0) {
      await supabase
        .from("messages")
        .update({ is_read: true })
        .in("id", unreadIds);
      
      fetchConversations();
    }
  };

  const handleSendMessage = async () => {
    if (!user || !selectedConversation || !newMessage.trim()) return;

    const { error } = await supabase
      .from("messages")
      .insert({
        sender_id: user.id,
        recipient_id: selectedConversation,
        message: newMessage.trim(),
      });

    if (error) {
      console.error("Error sending message:", error);
      toast.error("Failed to send message");
      return;
    }

    setNewMessage("");
    fetchMessages(selectedConversation);
    fetchConversations();
    toast.success("Message sent");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <p className="text-muted-foreground">Loading messages...</p>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-8">Messages</h1>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Conversations List */}
          <Card className="md:col-span-1">
            <CardHeader>
              <CardTitle>Conversations</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {conversations.length === 0 ? (
                <p className="text-muted-foreground p-6 text-center">No messages yet</p>
              ) : (
                <div className="divide-y">
                  {conversations.map((conv) => (
                    <button
                      key={conv.other_user_id}
                      onClick={() => fetchMessages(conv.other_user_id)}
                      className={`w-full text-left p-4 hover:bg-accent transition-colors ${
                        selectedConversation === conv.other_user_id ? "bg-accent" : ""
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <Avatar>
                          <AvatarFallback>{conv.other_user_name[0]}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <p className="font-semibold truncate">{conv.other_user_name}</p>
                            {conv.unread_count > 0 && (
                              <span className="bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full">
                                {conv.unread_count}
                              </span>
                            )}
                          </div>
                          {conv.listing_title && (
                            <p className="text-xs text-muted-foreground mb-1">
                              Re: {conv.listing_title}
                            </p>
                          )}
                          <p className="text-sm text-muted-foreground truncate">
                            {conv.last_message}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(conv.last_message_time).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Messages View */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>
                {selectedConversation ? (
                  conversations.find(c => c.other_user_id === selectedConversation)?.other_user_name
                ) : (
                  "Select a conversation"
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!selectedConversation ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <MessageCircle className="w-16 h-16 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">
                    Select a conversation to view messages
                  </p>
                </div>
              ) : (
                <>
                  <div className="space-y-4 mb-6 max-h-[500px] overflow-y-auto">
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex ${
                          msg.sender_id === user?.id ? "justify-end" : "justify-start"
                        }`}
                      >
                        <div
                          className={`max-w-[70%] rounded-lg p-3 ${
                            msg.sender_id === user?.id
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted"
                          }`}
                        >
                          <p className="text-sm">{msg.message}</p>
                          <p className="text-xs opacity-70 mt-1">
                            {new Date(msg.created_at).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <Textarea
                      placeholder="Type your message..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                      className="flex-1"
                      rows={3}
                    />
                    <Button onClick={handleSendMessage} size="icon">
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
