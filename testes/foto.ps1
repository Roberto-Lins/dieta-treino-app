# Fotografa uma página no Brave com tamanho e navegador de celular. Uso: foto.ps1 -Url ... -Saida C:\x.png [-UA ...] [-Js ...]
param($Url,$Saida,$UA='',$Js='',[int]$L=390,[int]$A=844,[int]$Espera=3500,[int]$Porta=9377)
$d="$env:TEMP\claude-brave-ios\foto$PID"
$b=Start-Process 'C:\Program Files\BraveSoftware\Brave-Browser\Application\brave.exe' -PassThru -ArgumentList '--headless=new',"--user-data-dir=$d",'--no-first-run',"--remote-debugging-port=$Porta",'about:blank'
try{
 $t=$null;for($i=0;$i -lt 60 -and !$t;$i++){Start-Sleep -Milliseconds 500;try{$t=(Invoke-RestMethod "http://127.0.0.1:$Porta/json")|?{$_.type -eq 'page'}|select -First 1}catch{}}
 $w=[Net.WebSockets.ClientWebSocket]::new();$c=[Threading.CancellationToken]::None;$w.ConnectAsync($t.webSocketDebuggerUrl,$c).Wait();$script:n=0
 function Cdp($m,$p=@{}){$script:n++;$x=[Text.Encoding]::UTF8.GetBytes((@{id=$script:n;method=$m;params=$p}|ConvertTo-Json -Depth 6 -Compress));$w.SendAsync([ArraySegment[byte]]$x,'Text',$true,$c).Wait()
  while($true){$ms=[IO.MemoryStream]::new();do{$buf=[byte[]]::new(1048576);$r=$w.ReceiveAsync([ArraySegment[byte]]$buf,$c).Result;$ms.Write($buf,0,$r.Count)}until($r.EndOfMessage);$o=[Text.Encoding]::UTF8.GetString($ms.ToArray())|ConvertFrom-Json;if($o.id -eq $script:n){return $o.result}}}
 Cdp 'Emulation.setDeviceMetricsOverride' @{width=$L;height=$A;deviceScaleFactor=2;mobile=$true}|Out-Null
 if($UA){Cdp 'Emulation.setUserAgentOverride' @{userAgent=$UA}|Out-Null}
 Cdp 'Page.navigate' @{url=$Url}|Out-Null;Start-Sleep -Milliseconds $Espera
 if($Js){(Cdp 'Runtime.evaluate' @{expression=$Js;awaitPromise=$true;returnByValue=$true}).result.value;Start-Sleep -Milliseconds $Espera}
 [IO.File]::WriteAllBytes($Saida,[Convert]::FromBase64String((Cdp 'Page.captureScreenshot' @{format='png'}).data))
}finally{Get-CimInstance Win32_Process -Filter "Name='brave.exe'"|?{$_.CommandLine -like "*claude-brave-ios\foto$PID*"}|%{Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue}}
