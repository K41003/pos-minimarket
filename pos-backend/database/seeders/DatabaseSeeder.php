<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Create admin
        User::create([
            'name' => 'Administrator',
            'username' => 'admin',
            'password' => Hash::make('admin123'),
            'role' => 'admin',
        ]);

        // Create manager
        User::create([
            'name' => 'Manager Toko',
            'username' => 'manager',
            'password' => Hash::make('manager123'),
            'role' => 'manager',
        ]);

        // Create cashier
        User::create([
            'name' => 'Kasir Budi',
            'username' => 'kasir',
            'password' => Hash::make('kasir123'),
            'role' => 'cashier',
        ]);

        // Create sample products
        $products = [
            ['barcode' => '8998866200312', 'name' => 'Indomie Goreng', 'category' => 'Mie Instan', 'purchase_price' => 2800, 'selling_price' => 3500, 'stock' => 50, 'min_stock' => 20],
            ['barcode' => '8998866101014', 'name' => 'Indomie Kuah Ayam Bawang', 'category' => 'Mie Instan', 'purchase_price' => 2800, 'selling_price' => 3500, 'stock' => 45, 'min_stock' => 20],
            ['barcode' => '8886008101051', 'name' => 'Aqua 600ml', 'category' => 'Minuman', 'purchase_price' => 3500, 'selling_price' => 5000, 'stock' => 30, 'min_stock' => 15],
            ['barcode' => '8998866201234', 'name' => 'Indomie Soto', 'category' => 'Mie Instan', 'purchase_price' => 2800, 'selling_price' => 3500, 'stock' => 40, 'min_stock' => 20],
            ['barcode' => '8991002100254', 'name' => 'Chitato BBQ 68g', 'category' => 'Snack', 'purchase_price' => 9500, 'selling_price' => 12000, 'stock' => 25, 'min_stock' => 10],
            ['barcode' => '8991002100261', 'name' => 'Chitato Rumput Laut 68g', 'category' => 'Snack', 'purchase_price' => 9500, 'selling_price' => 12000, 'stock' => 20, 'min_stock' => 10],
            ['barcode' => '8992775111020', 'name' => 'Minyak Goreng Bimoli 1L', 'category' => 'Bahan Masak', 'purchase_price' => 65000, 'selling_price' => 77000, 'stock' => 15, 'min_stock' => 5],
            ['barcode' => '8992775111037', 'name' => 'Minyak Goreng Bimoli 2L', 'category' => 'Bahan Masak', 'purchase_price' => 120000, 'selling_price' => 145000, 'stock' => 10, 'min_stock' => 5],
            ['barcode' => '8998866201456', 'name' => 'Mie Sedap Goreng', 'category' => 'Mie Instan', 'purchase_price' => 2700, 'selling_price' => 3400, 'stock' => 35, 'min_stock' => 15],
            ['barcode' => '8998866201567', 'name' => 'Mie Sedap Soto', 'category' => 'Mie Instan', 'purchase_price' => 2700, 'selling_price' => 3400, 'stock' => 30, 'min_stock' => 15],
            ['barcode' => '8991002100308', 'name' => 'Taro Net Seaweed 70g', 'category' => 'Snack', 'purchase_price' => 8500, 'selling_price' => 11000, 'stock' => 18, 'min_stock' => 10],
            ['barcode' => '8991002100315', 'name' => 'Taro Net BBQ 70g', 'category' => 'Snack', 'purchase_price' => 8500, 'selling_price' => 11000, 'stock' => 12, 'min_stock' => 10],
            ['barcode' => '8886008101068', 'name' => 'Aqua 1.5L', 'category' => 'Minuman', 'purchase_price' => 5500, 'selling_price' => 7500, 'stock' => 20, 'min_stock' => 10],
            ['barcode' => '8992775111044', 'name' => 'Gula Pasir Gulaku 1kg', 'category' => 'Bahan Masak', 'purchase_price' => 13500, 'selling_price' => 15500, 'stock' => 25, 'min_stock' => 10],
            ['barcode' => '8992775111051', 'name' => 'Gula Pasir Gulaku 2kg', 'category' => 'Bahan Masak', 'purchase_price' => 26000, 'selling_price' => 30000, 'stock' => 15, 'min_stock' => 5],
            ['barcode' => '8998866201678', 'name' => 'Kopi Kapal Api Special Mix 25g', 'category' => 'Minuman', 'purchase_price' => 1500, 'selling_price' => 2000, 'stock' => 60, 'min_stock' => 25],
            ['barcode' => '8998866201789', 'name' => 'Kopi Good Day Mocacinno 20g', 'category' => 'Minuman', 'purchase_price' => 1200, 'selling_price' => 1500, 'stock' => 50, 'min_stock' => 20],
            ['barcode' => '8991002100407', 'name' => 'Oreo Chocolate 137g', 'category' => 'Snack', 'purchase_price' => 8500, 'selling_price' => 10500, 'stock' => 20, 'min_stock' => 10],
            ['barcode' => '8991002100414', 'name' => 'Oreo Strawberry 137g', 'category' => 'Snack', 'purchase_price' => 8500, 'selling_price' => 10500, 'stock' => 15, 'min_stock' => 10],
            ['barcode' => '8886008101075', 'name' => 'Le Minerale 600ml', 'category' => 'Minuman', 'purchase_price' => 3200, 'selling_price' => 4500, 'stock' => 8, 'min_stock' => 10],
        ];

        foreach ($products as $product) {
            Product::create($product);
        }
    }
}
