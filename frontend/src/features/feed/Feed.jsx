import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchPosts, toggleLike, addComment } from "./postSlice";
import CreatePost from "./CreatePost";
import { Heart, MessageCircle } from "lucide-react";

export default function Feed() {
  const dispatch = useDispatch();
  const { items: posts } = useSelector((state) => state.posts);
  const { user } = useSelector((state) => state.auth);
  const [commentText, setCommentText] = useState({});

  useEffect(() => {
    dispatch(fetchPosts());
  }, [dispatch]);

  const handleCommentSubmit = (e, postId) => {
    e.preventDefault();
    const text = commentText[postId];
    if (!text?.trim()) return;
    dispatch(addComment({ postId, text }));
    setCommentText({ ...commentText, [postId]: "" });
  };

  return (
    <div className="max-w-2xl mx-auto p-4 sm:p-6">
      <CreatePost />

      <div className="space-y-5">
        {posts.map((post) => {
          const isLiked = post.likes?.includes(user._id);
          return (
            <article
              key={post._id}
              className="bg-bwira-surface border border-bwira-border rounded-2xl p-5 shadow-sm"
            >
              {/* Author Info */}
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-9 h-9 bg-bwira-primary text-white rounded-full flex items-center justify-center font-bold text-sm">
                  {post.author?.username?.[0]?.toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-semibold text-bwira-textMain">
                    {post.author?.username}
                  </p>
                  <p className="text-xs text-bwira-textMuted">
                    {new Date(post.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Post Content */}
              <p className="text-sm text-bwira-textMain leading-relaxed mb-3">
                {post.content}
              </p>

              {post.mediaUrl && (
                <img
                  src={post.mediaUrl}
                  alt="Post attachment"
                  className="w-full max-h-96 object-cover rounded-xl border border-bwira-border mb-3"
                />
              )}

              {/* Actions */}
              <div className="flex items-center space-x-6 pt-3 border-t border-bwira-border text-sm text-bwira-textMuted">
                <button
                  onClick={() => dispatch(toggleLike(post._id))}
                  className={`flex items-center space-x-1.5 font-medium transition-colors ${
                    isLiked ? "text-red-600" : "hover:text-bwira-textMain"
                  }`}
                >
                  <Heart size={18} fill={isLiked ? "currentColor" : "none"} />
                  <span>{post.likes?.length || 0}</span>
                </button>

                <div className="flex items-center space-x-1.5">
                  <MessageCircle size={18} />
                  <span>{post.comments?.length || 0}</span>
                </div>
              </div>

              {/* Comments Section */}
              <div className="mt-3 pt-3 border-t border-bwira-border space-y-2">
                {post.comments?.map((c, i) => (
                  <div
                    key={i}
                    className="bg-bwira-bg rounded-xl px-3 py-2 text-xs"
                  >
                    <span className="font-semibold text-bwira-textMain mr-2">
                      {c.user?.username}:
                    </span>
                    <span className="text-bwira-textMain">{c.text}</span>
                  </div>
                ))}

                <form
                  onSubmit={(e) => handleCommentSubmit(e, post._id)}
                  className="flex gap-2 mt-2"
                >
                  <input
                    type="text"
                    value={commentText[post._id] || ""}
                    onChange={(e) =>
                      setCommentText({
                        ...commentText,
                        [post._id]: e.target.value,
                      })
                    }
                    placeholder="Write a comment..."
                    className="flex-1 bg-bwira-bg border border-bwira-border rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-bwira-primary"
                  />
                  <button
                    type="submit"
                    className="text-xs font-semibold text-bwira-primary hover:underline px-2"
                  >
                    Reply
                  </button>
                </form>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
