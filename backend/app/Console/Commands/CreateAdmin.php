<?php

namespace App\Console\Commands;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;

class CreateAdmin extends Command
{
    protected $signature = 'admin:create
                            {email : Admin email address}
                            {--name=Admin : Display name}
                            {--password= : Password (prompted securely if omitted)}
                            {--force : Allow creating a second admin account}';

    protected $description = 'Create the single administrator account';

    public function handle(): int
    {
        if (User::where('role', UserRole::Admin)->exists() && ! $this->option('force')) {
            $this->error('An admin account already exists. Use --force to override.');

            return self::FAILURE;
        }

        $email = $this->argument('email');
        $password = $this->option('password') ?: $this->secret('Password');

        $validator = Validator::make(
            ['email' => $email, 'password' => $password],
            [
                'email' => ['required', 'email', 'max:255', 'unique:users,email'],
                'password' => ['required', Password::min(8)],
            ]
        );

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }

            return self::FAILURE;
        }

        $user = new User;
        $user->name = $this->option('name');
        $user->email = $email;
        $user->password = $password;
        $user->role = UserRole::Admin;
        $user->save();

        $this->info("Admin account created: {$user->email}");

        return self::SUCCESS;
    }
}
