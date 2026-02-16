import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase-admin';

// PUT /api/admin/users/password — Reset a user's password
export async function PUT(req: NextRequest) {
    try {
        const body = await req.json();
        const { user_id, new_password } = body;

        if (!user_id || !new_password) {
            return NextResponse.json({ error: 'user_id and new_password are required' }, { status: 400 });
        }

        if (new_password.length < 6) {
            return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 });
        }

        const supabase = createAdminClient();

        const { error } = await supabase.auth.admin.updateUserById(user_id, {
            password: new_password,
        });

        if (error) throw error;

        return NextResponse.json({ status: 'password_updated' });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
