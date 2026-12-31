package org.aegisphish.lab

import android.app.Activity
import android.os.Bundle
import android.graphics.Color
import android.view.View
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView

/** Offline, synthetic training only. No network requests or credentials. */
class MainActivity : Activity() {
    private val choices = listOf(
        "Open the document and sign in",
        "Verify using a trusted channel and report",
        "Forward the message to colleagues"
    )

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        showHome()
    }

    private fun screen(title: String): LinearLayout {
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(32, 40, 32, 32)
            setBackgroundColor(Color.rgb(246, 249, 253))
        }
        val scroll = ScrollView(this).apply { addView(root) }
        setContentView(scroll)
        text(root, title, 24)
        return root
    }

    private fun text(root: LinearLayout, value: String, size: Float = 17f): TextView {
        return TextView(this).apply {
            text = value
            textSize = size
            setTextColor(Color.rgb(25, 38, 60))
            setPadding(0, 14, 0, 14)
            root.addView(this)
        }
    }

    private fun button(root: LinearLayout, label: String, onClick: () -> Unit): Button {
        return Button(this).apply {
            text = label
            isAllCaps = false
            setOnClickListener { onClick() }
            root.addView(this)
        }
    }

    private fun showHome() {
        val root = screen("Aegis Phish Lab")
        text(root, "Android-first cyber defence training · Offline prototype")
        text(root, "Practice recognising suspicious messages with fictional evidence. No emails are sent and no passwords are requested.")
        button(root, "Start phishing awareness exercise") { showScenario() }
        button(root, "Browser investigation lesson") { showBrowserLesson() }
    }

    private fun showScenario() {
        val root = screen("Scenario Studio")
        text(root, "Synthetic email from Training Desk <training@example.invalid>")
        text(root, "Subject: Urgent policy confirmation")
        text(root, "Please review the attached policy and sign in immediately. This exercise has no real attachment or sign-in link.")
        text(root, "What is the safest response?")
        choices.forEachIndexed { index, choice ->
            button(root, choice) { showFeedback(index == 1) }
        }
        button(root, "Back to home") { showHome() }
    }

    private fun showFeedback(correct: Boolean) {
        val root = screen(if (correct) "Good defensive decision" else "Review the warning signs")
        text(root, "Urgency and unexpected sign-in requests require independent verification. Report the message using an approved channel.")
        text(root, if (correct) "Score: 1/1" else "Score: 0/1")
        button(root, "Try again") { showScenario() }
        button(root, "Home") { showHome() }
    }

    private fun showBrowserLesson() {
        val root = screen("Browser Defence Lesson")
        text(root, "Educational explanation — not a live Chromium browser.")
        text(root, "Content-Security-Policy restricts allowed resource sources.")
        text(root, "X-Content-Type-Options: nosniff reduces MIME-type confusion.")
        text(root, "Referrer-Policy controls information sent in referrer headers.")
        text(root, "A security header or HTTPS connection alone does not prove a page is trustworthy.")
        button(root, "Home") { showHome() }
    }
}
