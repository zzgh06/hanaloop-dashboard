import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { Post } from '@/types';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json() as Partial<Omit<Post, 'id'>>;

    const row = await prisma.post.update({
      where: { id },
      data: {
        ...(body.title !== undefined && { title: body.title }),
        ...(body.resourceUid !== undefined && { resourceUid: body.resourceUid }),
        ...(body.dateTime !== undefined && { dateTime: body.dateTime }),
        ...(body.content !== undefined && { content: body.content }),
      },
    });

    const post: Post = {
      id: row.id,
      title: row.title,
      resourceUid: row.resourceUid,
      dateTime: row.dateTime,
      content: row.content,
    };

    return NextResponse.json(post);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: '노트 수정 실패' }, { status: 500 });
  }
}
