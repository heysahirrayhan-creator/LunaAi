<?php
/**
 * Plugin Name: Luna AI Embed
 * Description: Adds the Luna AI companion to WordPress using a hosted Luna AI server.
 * Version: 1.0.0
 * Author: Luna AI Project
 */
if (!defined('ABSPATH')) exit;

function luna_ai_settings_init() {
    register_setting('luna_ai_embed', 'luna_ai_api_base', array('sanitize_callback' => 'esc_url_raw'));
    add_settings_section('luna_ai_main', 'Luna AI server settings', function () {
        echo '<p>Enter the public URL of your deployed Luna AI Node.js server.</p>';
    }, 'luna_ai_embed');
    add_settings_field('luna_ai_api_base', 'Server URL', function () {
        $value = get_option('luna_ai_api_base', '');
        echo '<input type="url" name="luna_ai_api_base" value="' . esc_attr($value) . '" class="regular-text" placeholder="https://your-chatbot-server.com" required />';
    }, 'luna_ai_embed', 'luna_ai_main');
}
add_action('admin_init', 'luna_ai_settings_init');

function luna_ai_embed_menu() {
    add_options_page('Luna AI Settings', 'Luna AI', 'manage_options', 'luna-ai-embed', function () {
        echo '<div class="wrap"><h1>Luna AI Settings</h1><form method="post" action="options.php">';
        settings_fields('luna_ai_embed'); do_settings_sections('luna_ai_embed'); submit_button();
        echo '</form><p>Use <code>[lunaai]</code> on any page or post to show the chatbot.</p></div>';
    });
}
add_action('admin_menu', 'luna_ai_embed_menu');

function luna_ai_embed_shortcode() {
    $base = rtrim(get_option('luna_ai_api_base', ''), '/');
    if (!$base) return current_user_can('manage_options') ? '<p>Luna AI: set your server URL in Settings → Luna AI.</p>' : '';
    $id = 'luna-ai-frame-' . wp_rand(1000, 999999);
    $url = esc_url($base . '/');
    return '<div id="' . esc_attr($id) . '" style="width:100%;height:760px;min-height:620px;overflow:hidden;border-radius:18px"><iframe title="Luna AI Assistant" src="' . $url . '" loading="lazy" style="width:100%;height:100%;border:0" allow="clipboard-write"></iframe></div>';
}
add_shortcode('lunaai', 'luna_ai_embed_shortcode');
