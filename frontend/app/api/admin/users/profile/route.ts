import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase-admin';

// PUT /api/admin/users/profile — Update user profile info
export async function PUT(req: NextRequest) {
    try {
        const body = await req.json();
        const { user_id, full_name, phone, role } = body;

        if (!user_id) {
            return NextResponse.json({ error: 'user_id is required' }, { status: 400 });
        }

        const updateData: Record<string, string> = {};
        if (full_name !== undefined) updateData.full_name = full_name;
        if (phone !== undefined) updateData.phone = phone;
        if (role !== undefined) updateData.role = role;

        if (Object.keys(updateData).length === 0) {
            return NextResponse.json({ error: 'No fields to update' }, { status: 400 });
        }

        const supabase = createAdminClient();

        const { error } = await supabase
            .from('profiles')
            .update(updateData)
            .eq('id', user_id);

        if (error) throw error;

        return NextResponse.json({ status: 'profile_updated' });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
