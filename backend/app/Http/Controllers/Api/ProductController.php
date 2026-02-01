<?php

// app/Http/Controllers/Api/ProductController.php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index()
    {

        return Product::all();
    }

    public function store(Request $request)
    {

        $data = $request->validate([
            'name' => 'required|string',
            'category' => 'required|string',
            'price' => 'required|numeric|min:0',
            'stock' => 'required|integer|min:0',
            'description' => 'nullable|string',
        ]);

        return Product::create($data);
    }

    public function show(Product $product)
    {

        return $product;
    }

    public function update(Request $request, Product $product)
    {

        $data = $request->validate([
            'name' => 'required|string',
            'category' => 'required|string',
            'price' => 'required|numeric|min:0',
            'stock' => 'required|integer|min:0',
            'description' => 'nullable|string',
        ]);

        $product->update($data);

        return $product;
    }

    public function destroy(Product $product)
    {

        $product->delete();

        return response()->noContent();
    }
}
