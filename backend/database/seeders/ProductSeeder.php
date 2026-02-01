<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Product;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        Product::truncate();

        Product::insert([
            [
                'name' => 'Laptop Dell XPS 15',
                'category' => 'Electronics',
                'price' => 1299.99,
                'stock' => 15,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'iPhone 15 Pro',
                'category' => 'Electronics',
                'price' => 999.99,
                'stock' => 25,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Office Chair',
                'category' => 'Furniture',
                'price' => 299.99,
                'stock' => 8,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Desk Lamp LED',
                'category' => 'Lighting',
                'price' => 49.99,
                'stock' => 42,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Wireless Mouse',
                'category' => 'Electronics',
                'price' => 29.99,
                'stock' => 67,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
    }
}
