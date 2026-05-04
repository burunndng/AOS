package space.auraos.app

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient

class WebAppClient(
    private val context: Context,
    private val onPageError: () -> Unit,
) : WebViewClient() {

    override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
        val uri = request.url
        val appHost = Uri.parse(WEBAPP_URL).host
        return if (uri.host?.equals(appHost, ignoreCase = true) == true) {
            false
        } else {
            val intent = Intent(Intent.ACTION_VIEW, uri)
            context.startActivity(intent)
            true
        }
    }

    override fun onReceivedError(
        view: WebView,
        request: WebResourceRequest,
        error: WebResourceError,
    ) {
        if (request.isForMainFrame) {
            onPageError()
        }
    }

    companion object {
        const val WEBAPP_URL = "https://auraos.space"
    }
}
