<?php

namespace App\Http\Controllers;

use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class UserController extends Controller
{
    /**
     * Display a listing of users with their media collection.
     */
    public function index(): AnonymousResourceCollection
    {
        $users = User::with('mediaCollection')->get();

        return UserResource::collection($users);
    }

    /**
     * Display a specific user with their media collection.
     */
    public function show(User $user): UserResource
    {
        $user->load('mediaCollection');

        return new UserResource($user);
    }
}
