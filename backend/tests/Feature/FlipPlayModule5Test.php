<?php

namespace Tests\Feature;

use App\Models\Media;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class FlipPlayModule5Test extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_register_and_login_with_jwt(): void
    {
        $registerResponse = $this->postJson('/api/register', [
            'name' => 'New Listener',
            'email' => 'listener@flipplay.test',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $registerResponse->assertCreated()
            ->assertJsonStructure([
                'message',
                'access_token',
                'token_type',
                'expires_in',
                'user' => ['id', 'name', 'email', 'role'],
            ])
            ->assertJsonPath('user.role', 'user');

        $loginResponse = $this->postJson('/api/login', [
            'email' => 'listener@flipplay.test',
            'password' => 'password123',
        ]);

        $loginResponse->assertOk()
            ->assertJsonStructure(['access_token', 'token_type', 'expires_in', 'user']);

        $badLogin = $this->postJson('/api/login', [
            'email' => 'listener@flipplay.test',
            'password' => 'wrong-password',
        ]);

        $badLogin->assertUnauthorized();
    }

    public function test_protected_me_and_logout_endpoints_require_valid_jwt(): void
    {
        $this->getJson('/api/me')->assertUnauthorized();

        $user = User::factory()->create(['role' => 'user']);
        $token = auth('api')->login($user);

        $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('data.email', $user->email)
            ->assertJsonPath('data.role', 'user');

        $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/logout')
            ->assertOk();

        // Reset guard user cache between requests in the same test
        auth('api')->forgetUser();

        $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/me')
            ->assertUnauthorized();
    }

    public function test_public_media_routes_are_accessible_without_token(): void
    {
        $media = Media::create([
            'title' => 'Public Movie',
            'type' => 'movie',
            'genre' => 'Action',
            'duration' => 110,
        ]);

        $this->getJson('/api/media')->assertOk()->assertJsonFragment(['title' => 'Public Movie']);
        $this->getJson("/api/media/{$media->id}")->assertOk()->assertJsonPath('data.title', 'Public Movie');
    }

    public function test_role_based_access_restricts_creator_studio_to_creator_role(): void
    {
        $regularUser = User::factory()->create(['role' => 'user']);
        $userToken = auth('api')->login($regularUser);

        $this->withHeader('Authorization', "Bearer {$userToken}")
            ->getJson('/api/creator-studio/media')
            ->assertForbidden();

        $this->withHeader('Authorization', "Bearer {$userToken}")
            ->postJson('/api/creator-studio/media', [
                'title' => 'Unauthorized Media',
                'type' => 'movie',
                'genre' => 'Drama',
                'duration' => 90,
            ])
            ->assertForbidden();
    }

    public function test_creator_can_perform_crud_and_upload_validated_thumbnail(): void
    {
        Storage::fake('public');

        $creator = User::factory()->create(['role' => 'creator']);
        $token = auth('api')->login($creator);

        // Create in Creator Studio with thumbnail
        $createResponse = $this->withHeader('Authorization', "Bearer {$token}")
            ->post('/api/creator-studio/media', [
                'title' => 'Creator Original Film',
                'type' => 'movie',
                'genre' => 'Sci-Fi',
                'duration' => 132,
                'director' => 'Jane Doe',
                'description' => 'An original sci-fi film.',
                'thumbnail' => UploadedFile::fake()->image('poster.jpg', 600, 400),
            ], ['Accept' => 'application/json']);

        $createResponse->assertCreated()
            ->assertJsonPath('data.title', 'Creator Original Film')
            ->assertJsonPath('data.user_id', $creator->id);

        $mediaId = $createResponse->json('data.id');
        $thumbnailPath = $createResponse->json('data.thumbnail_path');
        $this->assertNotNull($thumbnailPath);
        Storage::disk('public')->assertExists($thumbnailPath);

        // Reject invalid file type
        $this->withHeader('Authorization', "Bearer {$token}")
            ->post("/api/creator-studio/media/{$mediaId}/thumbnail", [
                'thumbnail' => UploadedFile::fake()->create('malware.pdf', 100, 'application/pdf'),
            ], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['thumbnail']);

        // Reject oversized file (> 2048 KB)
        $this->withHeader('Authorization', "Bearer {$token}")
            ->post("/api/creator-studio/media/{$mediaId}/thumbnail", [
                'thumbnail' => UploadedFile::fake()->image('huge.png')->size(3000),
            ], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['thumbnail']);

        // Replace thumbnail with valid PNG
        $uploadResponse = $this->withHeader('Authorization', "Bearer {$token}")
            ->post("/api/creator-studio/media/{$mediaId}/thumbnail", [
                'thumbnail' => UploadedFile::fake()->image('new-poster.png'),
            ], ['Accept' => 'application/json']);

        $uploadResponse->assertOk()
            ->assertJsonStructure(['message', 'thumbnail_url', 'data']);

        $newPath = $uploadResponse->json('data.thumbnail_path');
        Storage::disk('public')->assertMissing($thumbnailPath);
        Storage::disk('public')->assertExists($newPath);

        // Update & Delete
        $this->withHeader('Authorization', "Bearer {$token}")
            ->putJson("/api/creator-studio/media/{$mediaId}", [
                'title' => 'Creator Original Film (Updated)',
            ])
            ->assertOk()
            ->assertJsonPath('data.title', 'Creator Original Film (Updated)');

        $this->withHeader('Authorization', "Bearer {$token}")
            ->deleteJson("/api/creator-studio/media/{$mediaId}")
            ->assertOk();

        Storage::disk('public')->assertMissing($newPath);
        $this->assertDatabaseMissing('media', ['id' => $mediaId]);
    }

    public function test_cors_headers_are_returned_on_api_requests(): void
    {
        $response = $this->withHeader('Origin', 'http://localhost:3000')
            ->getJson('/api/media');

        $response->assertOk()
            ->assertHeader('Access-Control-Allow-Origin', 'http://localhost:3000');
    }
}
