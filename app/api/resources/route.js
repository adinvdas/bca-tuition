import { NextResponse } from 'next/server';
import { addResource, getResources } from '@/lib/db';

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const subjectId = searchParams.get('subject_id');
  const resources = await getResources(subjectId || null);
  return NextResponse.json(resources);
}

export async function POST(req) {
  const formData = await req.formData();
  const subjectId = formData.get('subject_id');
  const title = formData.get('title');
  const type = formData.get('type');
  const driveLink = formData.get('drive_link') || null;
  const description = formData.get('description') || '';

  try {
    await addResource(subjectId, title, type, driveLink, description);
    return NextResponse.redirect(new URL('/admin', req.url));
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
