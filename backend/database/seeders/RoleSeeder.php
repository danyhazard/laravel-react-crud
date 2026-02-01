<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\Role;
use App\Models\Permission;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('permission_role')->delete();
        DB::table('role_user')->delete();
        DB::table('roles')->delete();

        $admin = Role::create([
            'name' => 'Admin',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $user = Role::create([
            'name' => 'User',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // Admin → todos los permisos
        $admin->permissions()->sync(
            Permission::pluck('id')
        );

        // User → solo ver productos
        $user->permissions()->sync(
            Permission::where('name', 'products.view')->pluck('id')
        );
    }
}
