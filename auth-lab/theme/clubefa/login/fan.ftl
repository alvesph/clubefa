<#import "template.ftl" as layout>
<@layout.registrationLayout displayMessage=true; section>
  <#if section == "header">
    ${msg("cf"+step)}
  <#elseif section == "form">
    <#if invalid><p role="alert">${msg("cfInvalid"+step)}</p></#if>
    <#if step == "existing">
      <p>${msg("cfExistingHelp")}</p>
      <a href="https://app.localhost:8443/entrar">${msg("doLogIn")}</a>
    <#else>
      <form class="pf-v5-c-form" action="${url.loginAction}" method="post">
        <input type="hidden" name="csrf" value="${cfCsrf}">
        <#if step == "email">
          <p>${msg("cfSynthetic")}</p>
          <label for="email">${msg("email")}</label>
          <input type="email" id="email" name="email" autocomplete="email" required autofocus>
        <#elseif step == "code">
          <p>${msg("cfCodeHelp")}</p>
          <label for="code">${msg("cfCode")}</label>
          <input type="text" name="code" id="code" autocomplete="one-time-code" required autofocus>
        <#else>
          <label for="firstName">${msg("cfName")}</label>
          <input id="firstName" name="firstName" required autocomplete="nickname" autofocus>
          <label for="username">${msg("cfHandle")}</label>
          <input id="username" name="username" required autocomplete="username" pattern="[A-Za-z0-9_]{3,24}">
        </#if>
        <button id="kc-login" type="submit">${msg("cfContinue")}</button>
        <#if step == "code"><button type="submit" name="operation" value="resend" formnovalidate>${msg("cfResend")}</button></#if>
      </form>
    </#if>
  </#if>
</@layout.registrationLayout>
