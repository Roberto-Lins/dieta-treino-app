package com.invisia.dietatreino;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewClientCompat;

/* App inteiro offline: as telas, os modelos 3D e a tabela de alimentos vêm de assets/www.
   Os dados do usuário ficam no armazenamento local do WebView, só neste celular. */
public class MainActivity extends Activity {
  private static final String BASE = "https://appassets.androidplatform.net/assets/www/";
  private static final int ARQUIVO = 7;
  private WebView web;
  private ValueCallback<Uri[]> escolha;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    web = new WebView(this);
    web.setBackgroundColor(0xFF0B1131);
    setContentView(web);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setDatabaseEnabled(true);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setMediaPlaybackRequiresUserGesture(true);
    final WebViewAssetLoader carregador = new WebViewAssetLoader.Builder()
        .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
    web.setWebViewClient(new WebViewClientCompat() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return carregador.shouldInterceptRequest(r.getUrl()); }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        if ("appassets.androidplatform.net".equals(u.getHost())) return false;
        try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { }
        return true;
      }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (escolha != null) escolha.onReceiveValue(null);
        escolha = cb;
        Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
        try { startActivityForResult(Intent.createChooser(i, "Escolha o arquivo da consulta"), ARQUIVO); } catch (Exception e) { escolha = null; return false; }
        return true;
      }
    });
    web.addJavascriptInterface(new Ponte(), "Android");
    if (b != null) web.restoreState(b); else web.loadUrl(BASE + "index.html");
  }

  @Override protected void onActivityResult(int req, int res, Intent data) {
    if (req == ARQUIVO && escolha != null) {
      Uri u = (res == RESULT_OK && data != null) ? data.getData() : null;
      escolha.onReceiveValue(u != null ? new Uri[]{u} : null);
      escolha = null;
    } else super.onActivityResult(req, res, data);
  }

  @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); web.saveState(o); }

  @Override public void onBackPressed() {
    if (web.canGoBack()) web.goBack(); else super.onBackPressed();
  }

  /* Exportar backup: abre o menu de compartilhar do Android com o JSON (WhatsApp, e-mail, Claude). */
  class Ponte {
    @JavascriptInterface public void share(String texto, String nome) {
      Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain")
          .putExtra(Intent.EXTRA_SUBJECT, nome).putExtra(Intent.EXTRA_TEXT, texto);
      runOnUiThread(() -> startActivity(Intent.createChooser(i, "Enviar backup")));
    }
  }
}
