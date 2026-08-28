<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Transaction;
use App\Models\TransactionItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class DashboardController extends Controller
{
    public function summary(Request $request)
    {
        $today = Carbon::today();
        $yesterday = Carbon::yesterday();

        $todayStats = Transaction::whereDate('created_at', $today)
            ->selectRaw('COUNT(*) as total_transactions, SUM(total_amount) as total_revenue')
            ->first();

        $yesterdayStats = Transaction::whereDate('created_at', $yesterday)
            ->selectRaw('COUNT(*) as total_transactions, SUM(total_amount) as total_revenue')
            ->first();

        $avgTransaction = $todayStats->total_transactions > 0
            ? round($todayStats->total_revenue / $todayStats->total_transactions)
            : 0;

        $totalItemsSold = TransactionItem::whereDate('created_at', $today)
            ->sum('quantity');

        $topProducts = TransactionItem::whereDate('created_at', $today)
            ->select('product_name', DB::raw('SUM(quantity) as total_sold'))
            ->groupBy('product_name')
            ->orderByDesc('total_sold')
            ->limit(5)
            ->get();

        $lowStockProducts = Product::lowStock()
            ->select('id', 'name', 'stock', 'selling_price')
            ->orderBy('stock')
            ->limit(10)
            ->get();

        $last7Days = collect(range(0, 6))->map(function ($day) {
            $date = Carbon::today()->subDays($day);
            $stats = Transaction::whereDate('created_at', $date)
                ->selectRaw('SUM(total_amount) as revenue, COUNT(*) as count')
                ->first();
            return [
                'date' => $date->format('Y-m-d'),
                'label' => $date->format('D'),
                'revenue' => (int) $stats->revenue,
                'transactions' => (int) $stats->count,
            ];
        })->reverse()->values();

        return response()->json([
            'today' => [
                'revenue' => (int) $todayStats->total_revenue,
                'transactions' => (int) $todayStats->total_transactions,
                'avg_transaction' => $avgTransaction,
                'items_sold' => (int) $totalItemsSold,
            ],
            'yesterday' => [
                'revenue' => (int) $yesterdayStats->total_revenue,
                'transactions' => (int) $yesterdayStats->total_transactions,
            ],
            'top_products' => $topProducts,
            'low_stock' => $lowStockProducts,
            'chart_data' => $last7Days,
        ]);
    }
}
