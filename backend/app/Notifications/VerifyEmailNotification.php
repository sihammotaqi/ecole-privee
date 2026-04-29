<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class VerifyEmailNotification extends Notification
{
    use Queueable;

    /**
     * The verification URL.
     *
     * @var string
     */
    protected string $verificationUrl;

    /**
     * Create a new notification instance.
     */
    public function __construct(string $verificationUrl = '')
    {
        $this->verificationUrl = $verificationUrl;
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        $verifyUrl = $this->verificationUrl ?: (
            config('school.frontend_url', 'http://localhost:3000')
            . '/auth/verify-email?id=' . $notifiable->id
            . '&hash=' . sha1($notifiable->email)
        );

        return (new MailMessage)
            ->subject('Vérifiez votre adresse e-mail — ' . config('app.name'))
            ->greeting('Bonjour ' . $notifiable->first_name . ',')
            ->line('Merci de vous être inscrit sur ' . config('app.name') . ' !')
            ->line('Veuillez cliquer sur le bouton ci-dessous pour vérifier votre adresse e-mail.')
            ->action('Vérifier l\'adresse e-mail', $verifyUrl)
            ->line("Si vous n'avez pas créé de compte, aucune autre action n'est requise.")
            ->salutation('Cordialement, ' . config('app.name'));
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'verification_url' => $this->verificationUrl,
        ];
    }
}
