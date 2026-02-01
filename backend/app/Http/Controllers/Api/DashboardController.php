<?php 
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Role;

class DashboardController extends Controller
{
    public function index()
    {
        return response()->json([
            'stats' => [
                'users' => User::count(),
                'roles' => Role::count(),
            ]
        ]);
    }
}
