import { useState } from "react";
import type { useRepo } from "../repo";
import type { QNAThread, Thread, User, Comment } from "../types";
import { MessageCircle } from "lucide-react";
import CommentItem from "./CommentItem";


export default function ThreadDetail({
     thread,
     currentUser,
     repo,
}: {
    thread: Thread | QNAThread
   currentUser: User | null
   repo: ReturnType<typeof useRepo>

}) {

    const [newComment, setNewComment] = useState("");

    const [editing, setEditing] = useState(false)
    const [editTitle, serEditTitle] = useState(thread.title)
    const [editDescription, setEditDescription] = useState(thread.description)

    const comments: Comment [] = repo.state.comments.filter((c) => c.thread === thread.id )

    const isQNA = (thread as QNAThread).category === "QNA";
    const qna = isQNA ? (thread as QNAThread) : null

    const rootComments: Comment[] = comments.filter((c) => !c.parentCommentId);
    const getReplies =(commentId: number): Comment[] =>
     comments.filter((c) => c.parentCommentId === commentId)

    const handleAddComment = () => {
        if(!currentUser) {
            alert("Du måste vara inloggad för att kommentera.")
            return;
        }

        if(!newComment.trim()) return;
    
    repo.actions.addComment(thread.id, newComment, currentUser);
    setNewComment("")


};


const handleSaveThreadEdit = () => {

    if(!currentUser) return
    if(currentUser.userName !== thread.creator.userName && currentUser.isModerator) return

    const updatedThread = { ...thread, title: editTitle, description: editDescription};
    repo.actions.updateThread(updatedThread)
    setEditing(false)
}


const handleMarkAsAnswer = (commentId: number) => {

    if(!currentUser ) return;
    if(currentUser.userName !== thread.creator.userName) return
    if(!isQNA) return; 

    const updatedThread: QNAThread = { ...qna!, isAnswered: true, commentAnswerId: commentId, };
    repo.actions.updateThread(updatedThread);

};

   
    return (
        <div className="space-y-4 mt-9">
            <div className="rounded-2xl border bg-white p-4 shadow-sm">
                <h2 className="text-2xl font-bold text-gray-600 flex items-center gap-2">
                    {thread.title}
                    <span
                        className={`text-xs px-2 py-0.5 rounded-full border
                        ${thread.category === "THREAD" ? "bg-blue-50 text-blue-700 border-blue-200" : ""}
                        ${thread.category === "QNA" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : ""}
                        `}
                    >
                        {thread.category}
                    </span>

                    {isQNA && qna?.isAnswered && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-800 text-white">Besvarad</span>

                    )}

                  {currentUser &&
                    (currentUser.userName === thread.creator.userName || currentUser.isModerator) &&
                      !editing && (
                      <button
                       onClick={() => setEditing(true)}
                       className="px-3 py-1 text-xs border rounded bg-blue-500 text-who
                        border-blue-300 text-white hover:bg-blue-600 transtion"
                   >
                      Redigera tråd
                </button>
                 )}
             </h2>
                <div className="text-xs text-gray-600 mt-1">
                    Skapad {new Date(thread.creationDate).toLocaleString()} av {thread.creator.userName}
                </div>
                
                {editing ? (
                  <div className="mt-3 space-y-2">
                        <input 
                          value = {editTitle}
                          onChange={(e) => serEditTitle(e.target.value)}
                          className="w-full border rounded p-2 text-black"
                         />

                        <textarea
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          className="w-full border rounded p-2 text-black"
                          />

                    <div className="flex gap-2 mt-2">  
                        <button
                         onClick={handleSaveThreadEdit}
                         className="px-3 py-1 text-xs border rounded border-green-300 text-emerald-600 hover:bg-emerald-50 transtion font-bold bg-green-500 text-white"
                          
                        > 
                          Spara
                        </button>
                        <button
                           onClick={() => setEditing(false)}
                           className="px-3 py-1 text-xs border rounded border-red-300 text-red-600 hover:bg-red-600 transtion font-bold bg-red-500 text-white">
                           
                           Avbryt

                        </button>
                    </div>
                 </div>
                ) : (
                 <p className="mt-3 text-gray-600">{thread.description } </p> 
                )}
            </div>

            {/* Todo Add Comments and functions commentItem and commentform*/}
            <div className="rounded-2xl border bg-white p-4 shadow-sm">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-gray-800">
               <MessageCircle size={18} className="text-blue-600" />
                Kommentarer
            </h3>
                {comments.length === 0 ? (
                    <p className="text-sm text-gray-500">Inga kommentarer än.</p>
                ): (

                 <ul className="space-y-3">
                    {rootComments.map((c) => (
                        <div key={c.id}>
                          <CommentItem 
                              key={c.id}
                              c={c}
                              qna={qna}
                              currentUser={currentUser}
                              thread={thread}
                              repo={repo}
                              handleMarkAsAnswer={ handleMarkAsAnswer}
                        />             
                        <ul className="ml-6 mt-2 space-y-2">
                            {getReplies(c.id).map((reply) => (
                            <CommentItem 
                                key={reply.id}
                                c={reply}
                                qna={qna}
                                currentUser={currentUser}
                                thread={thread}
                                repo={repo}
                                handleMarkAsAnswer={ handleMarkAsAnswer}
                          />                          
                    ))}
                 </ul>
                </div>
             ))}
            </ul>
            )}
              {currentUser && (
                    <div className="mt-4">
                        <textarea
                          value={newComment}
                          onChange={(e) => setNewComment(e.target.value)}
                          className="w-full border rounded p-2 text-sm text-black"
                          placeholder="Skriv en kommentar..."
                        />
                        <button 
                          onClick={handleAddComment}
                          className="mt-2 px-3 py-1.5 bg-blue-500 text-white rounded hover:bg-blue-600 "
                          >Skicka
                        </button>
                    </div>
                 )}
            </div>
        </div>
    )
}