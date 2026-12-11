---
title: Publications
nav:
  order: 2
description: "Journal and conference papers from the IRIS Lab at HKUST in RF and microwave engineering, including IEEE T-MTT, IMS, EuMC and ARFTG, by year and by topic."
---

# {% include icon.html icon="fa-solid fa-book" %} Publications
Research by members of the Intelligent Radio and Integrated Systems (IRIS) Laboratory is disseminated through top-tier international conferences and journals in RF and microwave engineering. These include leading venues such as the IEEE International Microwave Symposium (IMS), the European Microwave Conference (EuMC), and the IEEE Transactions on Microwave Theory and Techniques (T-MTT), among others.

{% include publication-stats.html %}

## Featured

{% comment %} chosen in _data/featured.yaml {% endcomment %}
{% for id in site.data.featured %}
  {% include citation.html lookup=id style="rich" %}
{% endfor %}

## All

{% comment %}
  Topic buttons search the list (several words: a paper matching any of them is shown); year buttons
  jump to that year's heading in the list.
{% endcomment %}
{% capture years %}{% for c in site.data.citations %}{{ c.date | date: "%Y" }}{% unless forloop.last %},{% endunless %}{% endfor %}{% endcapture %}
{% assign years = years | split: "," | uniq | sort | reverse %}
<div class="pub-filters">
  <div class="pub-filter-row">
    <span class="pub-filter-label">Topic</span>
    <a class="pub-chip" data-q="" href="{{ "publications/" | relative_url }}">All</a>
    <a class="pub-chip" data-q='"lineariz" "predistortion" "pre-distortion" "post-distortion"' href="?search=%22lineariz%22+%22predistortion%22+%22pre-distortion%22+%22post-distortion%22">Linearization and DPD</a>
    <a class="pub-chip" data-q='"array" "beamforming" "antenna" "calibration"' href="?search=%22array%22+%22beamforming%22+%22antenna%22+%22calibration%22">Antenna arrays</a>
    <a class="pub-chip" data-q='"amplifier" "doubler" "multiplier" "front-end"' href="?search=%22amplifier%22+%22doubler%22+%22multiplier%22+%22front-end%22">RF front ends</a>
    <a class="pub-chip" data-q='"testbed" "testing" "measurement" "characterization" "signal generation" "load-pull"' href="?search=%22testbed%22+%22testing%22+%22measurement%22+%22characterization%22+%22signal+generation%22+%22load-pull%22">Test and measurement</a>
  </div>
  <div class="pub-filter-row">
    <span class="pub-filter-label">Year</span>
    {% for y in years %}<a class="pub-chip" href="#{{ y }}">{{ y }}</a>{% endfor %}
  </div>
</div>
<script>
  // mark the topic button that matches the current search
  (function () {
    var q = new URLSearchParams(location.search).get("search") || "";
    document.querySelectorAll(".pub-chip[data-q]").forEach(function (a) {
      if (a.getAttribute("data-q") === q) a.setAttribute("aria-current", "true");
    });
  })();
</script>

{% include search-box.html %}

{% include search-info.html %}

{% include list.html data="citations" component="citation" style="rich" %}
