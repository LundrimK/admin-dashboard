import { create } from "zustand"

import type { Comment } from "@/types"
import { comments as seedComments } from "@/data"

interface CommentState {
  comments: Comment[]
  addComment: (comment: Omit<Comment, "id" | "createdAt">) => void
  deleteComment: (id: string) => void
}

export const useCommentStore = create<CommentState>()((set, get) => ({
  comments: seedComments,

  addComment: (comment) => {
    const newComment: Comment = {
      ...comment,
      id: `CMT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      createdAt: new Date().toISOString(),
    }
    set({ comments: [...get().comments, newComment] })
  },

  deleteComment: (id) => {
    set({ comments: get().comments.filter((c) => c.id !== id) })
  },
}))
