import { NextResponse } from 'next/server';
import { deleteResource } from '@/lib/db';

export async function DELETE(req, { params }) {
  const id = (await params).id;
  await deleteResource(id);
  return NextResponse.json({ success: true });
}
