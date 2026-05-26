/**
 * @swagger
 * /api/posts:
 *   get:
 *     tags: [posts]
 *     summary: 노트 목록 조회
 *     parameters:
 *       - in: query
 *         name: companyId
 *         schema:
 *           type: string
 *         description: 회사 ID로 필터링
 *     responses:
 *       200:
 *         description: Post 배열
 *   post:
 *     tags: [posts]
 *     summary: 노트 생성
 *     responses:
 *       201:
 *         description: 생성된 Post
 */
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { Post } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const companyId = searchParams.get('companyId');

    const rows = await prisma.post.findMany({
      where: companyId ? { resourceUid: companyId } : undefined,
      orderBy: { createdAt: 'desc' },
    });

    const posts: Post[] = rows.map((row) => ({
      id: row.id,
      title: row.title,
      resourceUid: row.resourceUid,
      dateTime: row.dateTime,
      content: row.content,
    }));

    return NextResponse.json(posts);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: '노트 조회 실패' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as Omit<Post, 'id'>;

    const row = await prisma.post.create({
      data: {
        title: body.title,
        resourceUid: body.resourceUid,
        dateTime: body.dateTime,
        content: body.content,
      },
    });

    const post: Post = {
      id: row.id,
      title: row.title,
      resourceUid: row.resourceUid,
      dateTime: row.dateTime,
      content: row.content,
    };

    return NextResponse.json(post, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: '노트 저장 실패' }, { status: 500 });
  }
}
