"use client"

import { useState } from "react"
import { CommentItem } from "./comment-item"
import { CommentForm } from "./comment-form"

interface Comment {
  id: string
  user_id: string
  post_id: string
  parent_comment_id: string | null
  content: string
  created_at: string
  updated_at: string
  profiles: {
    id: string
    username: string
    display_name: string
    avatar_url: string | null
    is_verified: boolean
  }
}

interface CommentSectionProps {
  postId: string
  initialComments: Comment[]
  currentUserId: string
}

export function CommentSection({ postId, initialComments, currentUserId }: CommentSectionProps) {
  const [comments, setComments] = useState(initialComments)

  const handleCommentAdded = (newComment: Comment) => {
    setComments([...comments, newComment])
  }

  return (
    <div className="bg-background">
      {/* Comments List */}
      <div className="divide-y">
        {comments.map((comment) => (
          <CommentItem key={comment.id} comment={comment} postId={postId} currentUserId={currentUserId} />
        ))}
      </div>

      {/* Add Comment Form */}
      <div className="sticky bottom-0 bg-background border-t p-4">
        <CommentForm postId={postId} onCommentAdded={handleCommentAdded} />
      </div>
    </div>
  )
}
