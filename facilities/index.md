---
title: Facilities
nav:
  order: 1.5
---

{% include section.html dark=true size="full" %}

<div class="fac-hero">
  <picture>
    <source
      type="image/webp"
      srcset="{{ "images/facilities/chamber-1000.webp" | relative_url }} 1000w, {{ "images/facilities/chamber-1600.webp" | relative_url }} 1600w, {{ "images/facilities/chamber-2400.webp" | relative_url }} 2400w"
      sizes="100vw"
    >
    <img
      src="{{ "images/facilities/chamber.jpg" | relative_url }}"
      alt="The lab's anechoic chamber with the MIMO over-the-air setup"
      fetchpriority="high"
    >
  </picture>
  <div class="fac-hero-copy">
    <h1>Facilities</h1>
  </div>
</div>

{% include section.html dark=true %}

<div class="fac-caps">
  <article class="fac-cap">
    <div class="fac-figure">{% include facilities/ota.svg %}</div>
    <div class="fac-text">
      <h2>MIMO over-the-air testing</h2>
      <dl class="fac-stats">
        <div><dt>channels</dt><dd>4</dd></div>
        <div><dt>per channel, transmit and receive</dt><dd>2<span>GHz</span></dd></div>
      </dl>
      <p>A four-channel MIMO over-the-air setup in the lab's anechoic chamber.</p>
    </div>
  </article>
  <article class="fac-cap">
    <div class="fac-figure">{% include facilities/stitch.svg %}</div>
    <div class="fac-text">
      <h2>Wideband signal generation and analysis</h2>
      <dl class="fac-stats">
        <div><dt>generation</dt><dd>8<span>GHz</span></dd></div>
        <div><dt>analysis</dt><dd>18<span>GHz</span></dd></div>
      </dl>
      <p>Bandwidths reached with spectral stitching, for device characterization.</p>
    </div>
  </article>
  <article class="fac-cap">
    <div class="fac-figure">{% include facilities/loadpull.svg %}</div>
    <div class="fac-text">
      <h2>Wideband active load-pull</h2>
      <p>Active load-pull characterization of devices under wideband signals.</p>
    </div>
  </article>
  <div class="fac-visit">
    <a class="fac-visit-link" href="mailto:eebenayed@ust.hk?subject=Lab%20visit%20request">Arrange a visit</a>
  </div>
</div>
