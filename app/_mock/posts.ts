import type { Post } from "@/types"

export const mockPosts: Post[] = [
  {
    id: "1",
    authorId: "1",
    category: "General",
    text: "Just arrived in Melbourne! Any recommendations for good coffee shops near University of Melbourne?",
    likesCount: 12,
    createdAt: "2024-01-20T08:30:00Z",
  },
  {
    id: "2",
    authorId: "2",
    category: "StudyTips",
    text: "Pro tip: Use the library group study rooms for better focus. Book them online in advance!",
    likesCount: 25,
    createdAt: "2024-01-19T15:45:00Z",
  },
  {
    id: "3",
    authorId: "3",
    category: "Events",
    text: "International student mixer this Friday at 6PM in the student union. Free pizza! 🍕",
    likesCount: 8,
    createdAt: "2024-01-18T12:00:00Z",
  },
]
