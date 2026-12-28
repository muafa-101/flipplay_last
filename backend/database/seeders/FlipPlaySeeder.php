<?php

namespace Database\Seeders;

use App\Models\Media;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class FlipPlaySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Create Sample Users (1 creator, 1 standard user)
        $user1 = User::updateOrCreate(
            ['email' => 'abdoel@example.com'],
            [
                'name' => 'Abdoel Fattah',
                'password' => Hash::make('password123'),
                'role' => 'creator',
            ]
        );

        $user2 = User::updateOrCreate(
            ['email' => 'sarah@example.com'],
            [
                'name' => 'Sarah Connor',
                'password' => Hash::make('password123'),
                'role' => 'user',
            ]
        );

        // 2. Create Sample Media (from Module 3 FlipPlay case study, owned by creator $user1)
        $media1 = Media::updateOrCreate(
            ['title' => 'Inception'],
            [
                'user_id' => $user1->id,
                'type' => 'movie',
                'genre' => 'Sci-Fi',
                'duration' => 148,
                'director' => 'Christopher Nolan',
                'description' => 'A thief who steals corporate secrets through dream-sharing technology.',
            ]
        );

        $media2 = Media::updateOrCreate(
            ['title' => 'Spirited Away'],
            [
                'user_id' => $user1->id,
                'type' => 'movie',
                'genre' => 'Animation',
                'duration' => 125,
                'director' => 'Hayao Miyazaki',
                'description' => 'A young girl enters a world ruled by gods, witches, and spirits.',
            ]
        );

        $media3 = Media::updateOrCreate(
            ['title' => 'Interstellar'],
            [
                'user_id' => $user1->id,
                'type' => 'movie',
                'genre' => 'Sci-Fi',
                'duration' => 169,
                'director' => 'Christopher Nolan',
                'description' => 'When Earth becomes uninhabitable, a farmer and ex-NASA pilot must find a new home.',
            ]
        );

        $media4 = Media::updateOrCreate(
            ['title' => 'FlipPlay Intro Podcast'],
            [
                'user_id' => $user1->id,
                'type' => 'podcast',
                'genre' => 'Talkshow',
                'duration' => 25,
                'director' => null,
                'description' => 'Welcome episode introducing the FlipPlay media platform.',
            ]
        );

        // 3. Attach Media into User Collections (Pivot table: media_user)
        // User 1 has Inception and Spirited Away
        $user1->mediaCollection()->syncWithoutDetaching([$media1->id, $media2->id]);

        // User 2 has Inception and Interstellar
        $user2->mediaCollection()->syncWithoutDetaching([$media1->id, $media3->id]);
    }
}
