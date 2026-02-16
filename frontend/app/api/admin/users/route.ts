import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase-admin';

// GET /api/admin/users — List all users
export async function GET() {
    try {
        const supabase = createAdminClient();

        // Fetch profiles
        const { data: profiles, error: profilesError } = await supabase
            .from('profiles')
            .select('*')
            .order('created_at', { ascending: false });

        if (profilesError) throw profilesError;

        // Fetch auth users for emails
        const { data: authData, error: authError } = await supabase.auth.admin.listUsers();
        const emailMap: Record<string, string> = {};
        if (authData?.users) {
            for (const u of authData.users) {
                emailMap[u.id] = u.email || 'N/A';
            }
        }

        const users = (profiles || []).map((p) => ({
            id: p.id,
            full_name: p.full_name || '',
            phone: p.phone || '',
            role: p.role || 'student',
            email: emailMap[p.id] || 'N/A',
            created_at: p.created_at || '',
        }));

        return NextResponse.json({ users });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// POST /api/admin/users — Create a new user
export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { email, password, full_name, role = 'student' } = body;

        if (!email || !password || !full_name) {
            return NextResponse.json({ error: 'email, password, and full_name are required' }, { status: 400 });
        }

        const supabase = createAdminClient();

        // Create auth user
        const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
            email,
            password,
            email_confirm: true,
            user_metadata: { full_name, role },
        });

        if (authError) throw authError;
        if (!authUser.user) {
            return NextResponse.json({ error: 'Failed to create user' }, { status: 400 });
        }

        const userId = authUser.user.id;

        // Insert profile
        await supabase.from('profiles').upsert({
            id: userId,
            full_name,
            role,
        });

        return NextResponse.json({ status: 'created', user_id: userId });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// DELETE /api/admin/users — Delete a user
export async function DELETE(req: NextRequest) {
    try {
        const body = await req.json();
        const { user_id } = body;

        if (!user_id) {
            return NextResponse.json({ error: 'user_id is required' }, { status: 400 });
        }

        const supabase = createAdminClient();

        // Delete from auth (profile cascades)
        const { error } = await supabase.auth.admin.deleteUser(user_id);
        if (error) throw error;

        return NextResponse.json({ status: 'deleted' });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
