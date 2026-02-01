<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\Permission;

class PermissionSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('permission_role')->delete();
        DB::table('permissions')->delete();

        Permission::insert([
            ['name' => 'products.view',   'created_at' => now(), 'updated_at' => now()],
            ['name' => 'products.create', 'created_at' => now(), 'updated_at' => now()],
            ['name' => 'products.update', 'created_at' => now(), 'updated_at' => now()],
            ['name' => 'products.delete', 'created_at' => now(), 'updated_at' => now()],
            ['name' => 'users.manage',    'created_at' => now(), 'updated_at' => now()],
        ]);
    }
}
