import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export async function handleContactSubmission(event) {
    event.preventDefault();
    const email = document.getElementById('contact-email').value;
    const message = document.getElementById('contact-msg').value;

    const { data, error } = await supabase
        .from('portfolio_messages')
        .insert([{ email, message, timestamp: new Date() }]);

    if (error) {
        alert('Transmission failed.');
    } else {
        alert('Secure transmission received.');
    }
}
