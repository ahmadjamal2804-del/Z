
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { Comment } from '@/lib/articles';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useAuth } from '@/hooks/useAuth';
import { Badge } from './ui/badge';
import { transformGoogleDriveUrl } from '@/lib/utils';
import { MessageSquareReply } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getProfileData } from '@/lib/profile';
import { ProfileData } from '@/lib/profile';
import { useEffect } from 'react';


interface CommentSectionProps {
  comments: Comment[];
}

const commentSchema = z.object({
  author: z.string().min(1, 'Nama tidak boleh kosong.'),
  content: z.string().min(3, 'Komentar minimal 3 karakter.'),
});

const replySchema = z.object({
  content: z.string().min(3, 'Balasan minimal 3 karakter.'),
});

async function fetchProfileData(): Promise<ProfileData | null> {
    const res = await fetch('/api/profile');
    if (!res.ok) return null;
    return res.json();
}


export function CommentSection({ comments: initialComments }: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [replyingTo, setReplyingTo] = useState<number | null>(null);
  const { isAuthenticated } = useAuth();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);

  useEffect(() => {
    async function loadProfile() {
        const data = await fetchProfileData();
        setProfileData(data);
    }
    loadProfile();
  }, [])

  const commentForm = useForm<z.infer<typeof commentSchema>>({
    resolver: zodResolver(commentSchema),
    defaultValues: { author: '', content: '' },
  });

  const replyForm = useForm<z.infer<typeof replySchema>>({
    resolver: zodResolver(replySchema),
    defaultValues: { content: '' },
  });

  function onCommentSubmit(values: z.infer<typeof commentSchema>) {
    const newComment: Comment = {
      id: Date.now(),
      author: values.author,
      content: values.content,
      date: new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' }),
      avatar: `https://picsum.photos/seed/${values.author}/40/40`,
      replies: [],
    };
    setComments([newComment, ...comments]);
    commentForm.reset();
  }

  function onReplySubmit(values: z.infer<typeof replySchema>, parentId: number) {
    if (!profileData) return;

    const newReply: Comment = {
      id: Date.now(),
      author: profileData.name,
      content: values.content,
      date: new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' }),
      avatar: profileData.imageUrl,
      isAdmin: true,
    };
    
    const updatedComments = comments.map(comment => {
      if (comment.id === parentId) {
        return {
          ...comment,
          replies: [...(comment.replies || []), newReply],
        };
      }
      return comment;
    });

    setComments(updatedComments);
    replyForm.reset();
    setReplyingTo(null);
  }

  const renderComment = (comment: Comment, isReply: boolean = false) => (
    <div key={comment.id} className={cn("flex space-x-4", isReply && "mt-4")}>
      <Avatar>
        <AvatarImage 
            src={comment.isAdmin ? transformGoogleDriveUrl(comment.avatar) : comment.avatar} 
            alt={`Avatar ${comment.author}`}
        />
        <AvatarFallback>{comment.author.charAt(0)}</AvatarFallback>
      </Avatar>
      <div className="flex-1">
        <div className="flex items-baseline justify-between">
          <div className="flex items-center space-x-2">
            <p className="font-semibold text-foreground">{comment.author}</p>
            {comment.isAdmin && <Badge variant="secondary">Admin</Badge>}
          </div>
          <p className="text-xs text-muted-foreground">{comment.date}</p>
        </div>
        <p className="text-muted-foreground mt-1">{comment.content}</p>

        {isAuthenticated && !isReply && (
          <Button variant="ghost" size="sm" className="mt-2 text-muted-foreground" onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}>
            <MessageSquareReply className="mr-2 h-4 w-4" />
            {replyingTo === comment.id ? 'Batal' : 'Balas'}
          </Button>
        )}

        {replyingTo === comment.id && (
          <div className="mt-4">
            <Form {...replyForm}>
              <form onSubmit={replyForm.handleSubmit((values) => onReplySubmit(values, comment.id))} className="space-y-4">
                <FormField
                  control={replyForm.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Balasan Anda</FormLabel>
                      <FormControl>
                        <Textarea placeholder={`Membalas ${comment.author}...`} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className='flex gap-2'>
                    <Button type="submit">Kirim Balasan</Button>
                    <Button variant="ghost" onClick={() => setReplyingTo(null)}>Batal</Button>
                </div>
              </form>
            </Form>
          </div>
        )}

        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-4 pl-6 border-l-2">
             {comment.replies.map(reply => renderComment(reply, true))}
          </div>
        )}

      </div>
    </div>
  );

  return (
    <section>
      <h2 className="text-2xl font-bold tracking-tight mb-6">Komentar ({comments.length})</h2>
      
      {!isAuthenticated && (
        <div className="mb-8">
          <Form {...commentForm}>
            <form onSubmit={commentForm.handleSubmit(onCommentSubmit)} className="space-y-4">
              <FormField
                control={commentForm.control}
                name="author"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nama</FormLabel>
                    <FormControl>
                      <Input placeholder="Nama Anda" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={commentForm.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Komentar Anda</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Tulis komentar Anda di sini..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit">Kirim Komentar</Button>
            </form>
          </Form>
        </div>
      )}

      <div className="space-y-6">
        {comments.map(comment => renderComment(comment))}
        {comments.length === 0 && (
          <p className="text-muted-foreground text-center py-4">Belum ada komentar. Jadilah yang pertama!</p>
        )}
      </div>
    </section>
  );
}
