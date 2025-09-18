"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Send, Users } from "lucide-react"
import { getChatHistory, sendChatMessage, subscribeToChat } from "@/lib/api"
import { formatRelativeTime } from "@/lib/format"
import { getCurrentUser } from "@/lib/auth"
import type { ChatMessage } from "@/types"

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isSending, setIsSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const currentUser = getCurrentUser()

  useEffect(() => {
    loadChatHistory()
    const unsub = subscribeToChat((msg) => {
      setMessages((prev) => [...prev, msg])
    })
    return () => unsub()
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const loadChatHistory = async () => {
    try {
      const history = await getChatHistory()
      setMessages(history)
    } catch (error) {
      console.error("Failed to load chat history:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || isSending) return

    setIsSending(true)
    try {
      const message = await sendChatMessage(newMessage.trim())
      setMessages((prev) => [...prev, message])
      setNewMessage("")
    } catch (error) {
      console.error("Failed to send message:", error)
    } finally {
      setIsSending(false)
    }
  }

  if (isLoading) {
    return (
      <ProtectedRoute>
        <div className="flex items-center justify-center min-h-[400px]">
          <p>Loading chat...</p>
        </div>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Student Chat</h1>
            <p className="text-muted-foreground">Connect with fellow international students</p>
          </div>
          <Badge variant="secondary" className="flex items-center gap-1">
            <Users className="h-3 w-3" />
            Global Channel
          </Badge>
        </div>

        <Card className="h-[600px] flex flex-col">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Global Student Channel
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Welcome to the global channel for all logged-in students. Be respectful and help each other out!
            </p>
          </CardHeader>

          <CardContent className="flex-1 flex flex-col space-y-4">
            {/* Messages */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-2" style={{ maxHeight: 420 }}>
              {messages.map((message) => {
                const isCurrentUser = message.userId === currentUser?.id
                const displayName = message.authorName || (isCurrentUser ? currentUser?.name : 'User')
                const displayAvatar = message.authorAvatar || (isCurrentUser ? currentUser?.avatarUrl : undefined)

                return (
                  <div
                    key={message.id}
                    className={`flex items-start space-x-3 ${isCurrentUser ? "flex-row-reverse space-x-reverse" : ""}`}
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={displayAvatar || "/placeholder.svg"} />
                      <AvatarFallback>{displayName?.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className={`flex-1 space-y-1 ${isCurrentUser ? "text-right" : ""}`}>
                      <div className="flex items-center space-x-2">
                        <p className="text-sm font-medium">{displayName}</p>
                        <p className="text-xs text-muted-foreground">{formatRelativeTime(message.createdAt)}</p>
                      </div>
                      <div
                        className={`inline-block px-3 py-2 rounded-lg max-w-xs lg:max-w-md ${
                          isCurrentUser ? "bg-primary text-primary-foreground" : "bg-muted"
                        }`}
                      >
                        <p className="text-sm">{message.text}</p>
                      </div>
                    </div>
                  </div>
                )
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <form onSubmit={handleSendMessage} className="flex space-x-2">
              <Input
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type your message..."
                disabled={isSending}
                className="flex-1"
              />
              <Button type="submit" disabled={isSending || !newMessage.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Chat Guidelines */}
        <Card>
          <CardHeader>
            <CardTitle>Chat Guidelines</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>• Be respectful and kind to all community members</p>
            <p>• Help fellow students with questions and advice</p>
            <p>• Keep conversations relevant to student life in Australia</p>
            <p>• No spam, advertising, or inappropriate content</p>
            <p>• Report any issues to the moderators</p>
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  )
}
