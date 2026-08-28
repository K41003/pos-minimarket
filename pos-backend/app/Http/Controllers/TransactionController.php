<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Transaction;
use App\Models\TransactionItem;
use App\Models\StockLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TransactionController extends Controller
{
    public function index(Request $request)
    {
        $query = Transaction::with(['user', 'items']);

        if ($request->has('date')) {
            $query->whereDate('created_at', $request->date);
        }

        if ($request->has('from') && $request->has('to')) {
            $query->whereBetween('created_at', [$request->from, $request->to]);
        }

        $transactions = $query->orderBy('created_at', 'desc')->paginate(20);
        return response()->json($transactions);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
            'payment_method' => 'required|in:cash,qris',
            'cash_received' => 'nullable|integer|min:0',
        ]);

        return DB::transaction(function () use ($request, $validated) {
            $totalAmount = 0;
            $items = [];

            foreach ($validated['items'] as $item) {
                $product = Product::lockForUpdate()->find($item['product_id']);

                if ($product->stock < $item['quantity']) {
                    return response()->json([
                        'message' => "Stok {$product->name} tidak mencukupi. Tersedia: {$product->stock}"
                    ], 422);
                }

                $subtotal = $product->selling_price * $item['quantity'];
                $totalAmount += $subtotal;

                $items[] = [
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'product_barcode' => $product->barcode,
                    'quantity' => $item['quantity'],
                    'unit_price' => $product->selling_price,
                    'subtotal' => $subtotal,
                ];

                $oldStock = $product->stock;
                $product->stock -= $item['quantity'];
                $product->save();

                StockLog::create([
                    'product_id' => $product->id,
                    'type' => 'sale',
                    'quantity' => -$item['quantity'],
                    'before_stock' => $oldStock,
                    'after_stock' => $product->stock,
                    'reference_type' => 'transaction',
                    'user_id' => $request->user()->id,
                ]);
            }

            $changeAmount = 0;
            if ($validated['payment_method'] === 'cash' && $validated['cash_received']) {
                $changeAmount = $validated['cash_received'] - $totalAmount;
                if ($changeAmount < 0) {
                    return response()->json([
                        'message' => 'Uang diterima kurang dari total transaksi'
                    ], 422);
                }
            }

            $transaction = Transaction::create([
                'user_id' => $request->user()->id,
                'total_amount' => $totalAmount,
                'payment_method' => $validated['payment_method'],
                'cash_received' => $validated['cash_received'] ?? null,
                'change_amount' => $changeAmount,
            ]);

            foreach ($items as $item) {
                $item['transaction_id'] = $transaction->id;
                TransactionItem::create($item);
            }

            return response()->json([
                'transaction' => $transaction->load('items'),
                'message' => 'Transaksi berhasil',
            ], 201);
        });
    }

    public function show($id)
    {
        $transaction = Transaction::with(['items', 'user'])->findOrFail($id);
        return response()->json($transaction);
    }
}
