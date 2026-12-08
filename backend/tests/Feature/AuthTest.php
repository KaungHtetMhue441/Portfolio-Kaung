<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    private function frontendHeaders(): array
    {
        return ['referer' => 'http://localhost:3000'];
    }

    public function test_learner_can_register(): void
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Learner One',
            'email' => 'learner@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.role', 'learner');

        $this->assertDatabaseHas('users', [
            'email' => 'learner@example.com',
            'role' => 'learner',
        ]);
    }

    public function test_registration_never_assigns_admin_role(): void
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Sneaky Admin',
            'email' => 'sneaky@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'admin',
        ]);

        $response->assertCreated()->assertJsonPath('data.role', 'learner');
        $this->assertDatabaseHas('users', [
            'email' => 'sneaky@example.com',
            'role' => 'learner',
        ]);
    }

    public function test_register_validates_duplicate_email_and_password(): void
    {
        User::factory()->create(['email' => 'taken@example.com']);

        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Dup',
            'email' => 'taken@example.com',
            'password' => 'short',
            'password_confirmation' => 'short',
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['email', 'password']);
    }

    public function test_learner_can_login_and_access_me(): void
    {
        $user = User::factory()->create([
            'email' => 'learner@example.com',
            'password' => 'password123',
        ]);

        $login = $this->withHeaders($this->frontendHeaders())->postJson('/api/v1/auth/login', [
            'email' => 'learner@example.com',
            'password' => 'password123',
        ]);

        $login->assertOk()->assertJsonPath('data.id', $user->id);

        $me = $this->withHeaders($this->frontendHeaders())->getJson('/api/v1/auth/me');
        $me->assertOk()->assertJsonPath('data.email', 'learner@example.com');
    }

    public function test_login_fails_with_wrong_password(): void
    {
        User::factory()->create(['email' => 'learner@example.com', 'password' => 'password123']);

        $response = $this->withHeaders($this->frontendHeaders())->postJson('/api/v1/auth/login', [
            'email' => 'learner@example.com',
            'password' => 'wrong-password',
        ]);

        $response->assertUnprocessable()->assertJsonValidationErrors('email');
    }

    public function test_logout_invalidates_session(): void
    {
        $user = User::factory()->create(['password' => 'password123']);

        $this->withHeaders($this->frontendHeaders())->postJson('/api/v1/auth/login', [
            'email' => $user->email,
            'password' => 'password123',
        ])->assertOk();

        $this->withHeaders($this->frontendHeaders())->postJson('/api/v1/auth/logout')
            ->assertOk();

        // Simulate a fresh request lifecycle: guards cache the resolved user
        // per application instance, which does not happen across real requests.
        $this->app['auth']->forgetGuards();

        $this->withHeaders($this->frontendHeaders())->getJson('/api/v1/auth/me')
            ->assertUnauthorized();
    }

    public function test_guest_cannot_access_protected_endpoints(): void
    {
        $this->getJson('/api/v1/auth/me')->assertUnauthorized();
        $this->getJson('/api/v1/admin/dashboard')->assertUnauthorized();
        $this->getJson('/api/v1/learner/dashboard')->assertUnauthorized();
    }

    public function test_learner_cannot_access_admin_endpoints(): void
    {
        $user = User::factory()->create(['role' => UserRole::Learner]);

        $this->actingAs($user, 'web')
            ->getJson('/api/v1/admin/dashboard')
            ->assertForbidden();
    }

    public function test_admin_can_access_admin_but_not_learner_endpoints(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin, 'web')
            ->getJson('/api/v1/admin/dashboard')
            ->assertOk();

        $this->actingAs($admin, 'web')
            ->getJson('/api/v1/learner/dashboard')
            ->assertForbidden();
    }

    public function test_learner_can_access_learner_dashboard(): void
    {
        $user = User::factory()->create(['role' => UserRole::Learner]);

        $this->actingAs($user, 'web')
            ->getJson('/api/v1/learner/dashboard')
            ->assertOk();
    }

    public function test_forgot_password_returns_success_for_known_email(): void
    {
        User::factory()->create(['email' => 'learner@example.com']);

        $response = $this->postJson('/api/v1/auth/forgot-password', [
            'email' => 'learner@example.com',
        ]);

        $response->assertOk()->assertJsonPath('success', true);
        $this->assertDatabaseHas('password_reset_tokens', ['email' => 'learner@example.com']);
    }

    public function test_admin_create_command_creates_single_admin(): void
    {
        $this->artisan('admin:create', [
            'email' => 'admin@example.com',
            '--password' => 'secret-password',
        ])->assertSuccessful();

        $this->assertDatabaseHas('users', [
            'email' => 'admin@example.com',
            'role' => 'admin',
        ]);

        // Second admin is refused without --force.
        $this->artisan('admin:create', [
            'email' => 'admin2@example.com',
            '--password' => 'secret-password',
        ])->assertFailed();
    }
}
