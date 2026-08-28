<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\StockLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StockController extends Controller
{
    public function stockIn(Request $request)
    {
        $validated = $request->validate([
            'product_id' => 'required|exists:products,id',
            'quantity' => 'required|integer|min:1',
            'notes' => 'nullable|string',
        ]);

        $product = Product::findOrFail($validated['product_id']);
        $oldStock = $product->stock;
        $product->stock += $validated['quantity'];
        $product->save();

        StockLog::create([
            'product_id' => $product->id,
            'type' => 'in',
            'quantity' => $validated['quantity'],
            'before_stock' => $oldStock,
            'after_stock' => $product->stock,
            'notes' => $validated['notes'] ?? 'Stok masuk',
            'user_id' => $request->user()->id,
        ]);

        return response()->json([
            'message' => 'Stok masuk berhasil dicatat',
            'product' => $product,
        ]);
    }

    public function opname(Request $request)
    {
        $validated = $request->validate([
            'product_id' => 'required|exists:products,id',
            'physical_stock' => 'required|integer|min:0',
            'notes' => 'nullable|string',
        ]);

        $product = Product::findOrFail($validated['product_id']);
        $oldStock = $product->stock;
        $newStock = $validated['physical_stock'];
        $difference = $newStock - $oldStock;

        $product->stock = $newStock;
        $product->save();

        StockLog::create([
            'product_id' => $product->id,
            'type' => 'adjustment',
            'quantity' => $difference,
            'before_stock' => $oldStock,
            'after_stock' => $newStock,
            'notes' => $validated['notes'] ?? 'Stok opname',
            'user_id' => $request->user()->id,
        ]);

        return response()->json([
            'message' => 'Stok opname berhasil',
            'product' => $product,
        ]);
    }

    public function logs(Request $request)
    {
        $query = StockLog::with(['product', 'user'])->orderBy('created_at', 'desc');

        if ($request->has('product_id')) {
            $query->where('product_id', $request->product_id);
        }

        $logs = $query->paginate(20);
        return response()->json($logs);
    }
}
