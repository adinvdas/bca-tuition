import { NextResponse } from 'next/server';
import { addSubject, getSubjects } from '@/lib/db';

export async function GET() {
  const subjects = await getSubjects();
  return NextResponse.json(subjects);
}

export async function POST(req) {
  const formData = await req.formData();
  const name = formData.get('name');
  const code = formData.get('code');
  const description = formData.get('description') || '';
  const icon = formData.get('icon') || '📚';

  try {
    await addSubject(name, code, description, icon);
    return NextResponse.redirect(new URL('/admin', req.url));
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
