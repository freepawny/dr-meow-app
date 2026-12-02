<?php

namespace Tests\Feature;

use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ServiceFileUploadTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $user = User::create([
            'name' => 'Admin DR MEOWW',
            'email' => 'admin@drmeow.test',
            'password' => Hash::make('password123'),
        ]);

        /** @var string $token */
        $token = auth('api')->login($user);

        $this->withToken($token);
    }

    public function test_service_store_uploads_valid_image_and_returns_201(): void
    {
        Storage::fake('public');

        $file = UploadedFile::fake()->image('grooming.jpg', 400, 300);

        $response = $this->postJson('/api/v1/services', [
            'name' => 'Grooming Spa',
            'category' => 'grooming',
            'price' => 65000,
            'duration_minutes' => 60,
            'is_active' => true,
            'image' => $file,
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('success', true);

        $imagePath = $response->json('data.image');
        $imageUrl = $response->json('data.image_url');

        $this->assertIsString($imagePath);
        $this->assertStringStartsWith('services/', $imagePath);
        $this->assertIsString($imageUrl);
        $this->assertStringContainsString('/storage/services/', $imageUrl);

        Storage::disk('public')->assertExists($imagePath);

        $this->assertDatabaseHas('services', [
            'id' => 'grooming-spa',
            'name' => 'Grooming Spa',
            'image' => $imagePath,
        ]);
    }

    public function test_service_store_without_image_returns_422(): void
    {
        Storage::fake('public');

        $this->postJson('/api/v1/services', [
            'name' => 'Grooming Tanpa Gambar',
            'category' => 'grooming',
            'price' => 55000,
        ])->assertStatus(422)
            ->assertJsonPath('success', false)
            ->assertJsonStructure(['errors' => ['image']]);
    }

    public function test_service_store_with_non_image_file_returns_422(): void
    {
        Storage::fake('public');

        $pdf = UploadedFile::fake()->create('brosur.pdf', 100, 'application/pdf');

        $this->postJson('/api/v1/services', [
            'name' => 'Grooming File PDF',
            'category' => 'grooming',
            'price' => 55000,
            'image' => $pdf,
        ])->assertStatus(422)
            ->assertJsonPath('success', false)
            ->assertJsonStructure(['errors' => ['image']]);
    }

    public function test_service_store_with_oversized_image_returns_422(): void
    {
        Storage::fake('public');

        $oversized = UploadedFile::fake()->image('huge.jpg')->size(3000);

        $this->postJson('/api/v1/services', [
            'name' => 'Grooming Oversized',
            'category' => 'grooming',
            'price' => 55000,
            'image' => $oversized,
        ])->assertStatus(422)
            ->assertJsonPath('success', false)
            ->assertJsonStructure(['errors' => ['image']]);
    }

    public function test_service_update_without_new_image_keeps_existing_image(): void
    {
        Storage::fake('public');

        $existingPath = UploadedFile::fake()->image('old.jpg')->store('services', 'public');

        Service::create([
            'id' => 'grooming-keep',
            'name' => 'Old Name',
            'category' => 'grooming',
            'base_price' => 50000,
            'image' => $existingPath,
        ]);

        $response = $this->postJson('/api/v1/services/grooming-keep', [
            '_method' => 'PUT',
            'name' => 'Updated Name',
            'category' => 'clinic',
            'price' => 70000,
        ]);

        $response->assertOk()
            ->assertJsonPath('data.name', 'Updated Name')
            ->assertJsonPath('data.image', $existingPath);

        Storage::disk('public')->assertExists($existingPath);
    }

    public function test_service_update_with_new_image_replaces_old_file(): void
    {
        Storage::fake('public');

        $oldPath = UploadedFile::fake()->image('old.jpg')->store('services', 'public');

        Service::create([
            'id' => 'grooming-replace',
            'name' => 'Old Name',
            'category' => 'grooming',
            'base_price' => 50000,
            'image' => $oldPath,
        ]);

        $newFile = UploadedFile::fake()->image('new.png', 300, 300);

        $response = $this->postJson('/api/v1/services/grooming-replace', [
            '_method' => 'PUT',
            'name' => 'Replaced Name',
            'category' => 'styling',
            'price' => 80000,
            'image' => $newFile,
        ]);

        $response->assertOk()
            ->assertJsonPath('data.name', 'Replaced Name');

        $newPath = $response->json('data.image');

        $this->assertIsString($newPath);
        $this->assertNotEquals($oldPath, $newPath);
        Storage::disk('public')->assertMissing($oldPath);
        Storage::disk('public')->assertExists($newPath);
    }

    public function test_service_destroy_deletes_record_and_stored_image(): void
    {
        Storage::fake('public');

        $storedPath = UploadedFile::fake()->image('to-delete.jpg')->store('services', 'public');

        Service::create([
            'id' => 'grooming-delete',
            'name' => 'To Delete',
            'category' => 'grooming',
            'base_price' => 45000,
            'image' => $storedPath,
        ]);

        $this->deleteJson('/api/v1/services/grooming-delete')
            ->assertOk()
            ->assertJsonPath('success', true);

        $this->assertDatabaseMissing('services', ['id' => 'grooming-delete']);
        Storage::disk('public')->assertMissing($storedPath);
    }

    public function test_service_upload_without_jwt_returns_401(): void
    {
        Storage::fake('public');
        auth('api')->logout();

        $this->withHeaders(['Authorization' => ''])
            ->postJson('/api/v1/services', [
                'name' => 'Unauthorized Upload',
                'category' => 'grooming',
                'price' => 50000,
                'image' => UploadedFile::fake()->image('unauth.jpg'),
            ])->assertStatus(401)
            ->assertJsonPath('success', false);
    }
}
